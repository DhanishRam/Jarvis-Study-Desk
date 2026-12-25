import {runInput} from './secrets.mjs';

// Never place recognized text in an executable name, script or shell command.
export function deviceCommand(action, platform = process.platform) {
  if (action === 'shutdown') {
    if (platform === 'win32') return ['shutdown.exe',['/s','/t','0']];
    if (platform === 'darwin') return ['/usr/bin/osascript',['-e','tell application "System Events" to shut down']];
    return ['systemctl',['poweroff']];
  }
  if (!['up','down','mute','unmute'].includes(action)) throw Error('Unknown command.');
  if (platform === 'win32') {
    // Windows volume-up also unmutes, whereas the mute key toggles audio.
    const key = {up:175,down:174,mute:173,unmute:175}[action];
    const script = "Add-Type -Name AudioKeys -Namespace Desk -MemberDefinition '[System.Runtime.InteropServices.DllImport(\"user32.dll\")] public static extern void keybd_event(byte k,byte s,uint f,System.UIntPtr e);'; "+
      '[Desk.AudioKeys]::keybd_event('+key+',0,0,[UIntPtr]::Zero);[Desk.AudioKeys]::keybd_event('+key+',0,2,[UIntPtr]::Zero)';
    return ['powershell.exe',['-NoProfile','-NonInteractive','-Command',script]];
  }
  if (platform === 'darwin') {
    const cmd = {up:'set volume output volume ((output volume of (get volume settings)) + 5)',
      down:'set volume output volume ((output volume of (get volume settings)) - 5)',
      mute:'set volume with output muted',unmute:'set volume without output muted'}[action];
    return ['/usr/bin/osascript',['-e',cmd]];
  }
  return ['pactl',action === 'mute' || action === 'unmute'
    ? ['set-sink-mute','@DEFAULT_SINK@',action === 'mute'?'1':'0']
    : ['set-sink-volume','@DEFAULT_SINK@',action === 'up'?'+5%':'-5%']];
}

export async function device(action) {
  const result = await runInput(...deviceCommand(action));
  if (result.code !== 0) throw Error('Device command unavailable.');
}

export async function privateSpeech(text) {
  const [cmd,args] = process.platform === 'darwin' ? ['/usr/bin/say',[]] :
    process.platform === 'win32' ? ['powershell.exe',['-NoProfile','-NonInteractive','-Command',
      'Add-Type -AssemblyName System.Speech; [Console]::InputEncoding = [Text.Encoding]::UTF8; $s=New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.Speak([Console]::In.ReadToEnd()); $s.Dispose()']] :
      ['espeak-ng',['--stdin']];
  const result = await runInput(cmd,args,text.slice(0,900),75000);
  if (result.code !== 0) throw Error('Local voice unavailable.');
}

export function intent(input, now = Date.now()) {
  const text = input.trim().replace(/[’‘]/g,"'").replace(/^(?:hey\s+)?jarvis[ ,:]+/i,'').replace(/[.?!]+$/,'').trim();
  let m = text.match(/^(?:open|launch|start) ([\p{L}\p{N}][\p{L}\p{N} &+-]{0,60})$/iu);
  if (m) return {action:'launch',name:m[1]};
  m = text.match(/^(?:turn |set )?(?:the )?volume (up|down)$/i) || text.match(/^(?:turn )?(up|down) (?:the )?volume$/i)
    || text.match(/^(mute|unmute)(?: (?:the )?(?:sound|volume))?$/i);
  if (m) return {action:m[1].toLowerCase()};
  if (/^(?:shut ?down|power off)(?: (?:the |my )?(?:computer|pc|mac|laptop))?$/i.test(text)) return {action:'shutdown'};
  if (/^(?:what(?:'s| is) on (?:my |the )?screen|describe (?:my |the )?screen|read (?:my |the )?screen)$/i.test(text)) return {action:'screen'};
  if (/^(?:read|show|check)(?: me)? (?:my )?(?:new |unread )?(?:emails?|mail|inbox|gmail)$/i.test(text)) return {action:'inbox'};
  if (/^(?:what(?:'s| is) next(?: today)?|(?:read|show|check)(?: me)? (?:my )?calendar(?: today)?|what(?:'s| is) on my calendar(?: today)?)$/i.test(text)) return {action:'calendar'};
  if (/^(?:draft|write|compose|send) (?:an? )?(?:email|reply|message)\b/i.test(text)) return {action:'compose',text};
  m = text.match(/^remind me (?:to )?(.{1,180}?) in (\d{1,4}) (minutes?|hours?)$/i);
  if (m && +m[2]) return {action:'remind',text:m[1],due:now+Number(m[2])*(/^h/i.test(m[3])?3600000:60000)};
  m = text.match(/^remind me (?:to )?(.{1,180}?) at (\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?::([0-5]\d))?\s*(am|pm)?$/i);
  if (m) {
    const words = ['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
    const hour = /^\d+$/.test(m[2]) ? Number(m[2]) : words.indexOf(m[2].toLowerCase());
    if (hour > 23 || (m[4] && (hour > 12 || !hour))) return null;
    const times = m[4] ? [hour%12+(/^p/i.test(m[4])?12:0)] : hour>=1 && hour<=12 ? [hour%12,hour%12+12] : [hour];
    const due = Math.min(...times.map(h => {
      const d = new Date(now); d.setHours(h,Number(m[3]||0),0,0);
      if (+d <= now) d.setDate(d.getDate()+1);
      return +d;
    }));
    return {action:'remind',text:m[1],due};
  }
  return null;
}
