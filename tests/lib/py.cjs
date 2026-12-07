// LB13 (QA row 17): which command starts Python on this computer. Linux and Mac have `python3`; Windows usually has only
// `python` (there `python3` is missing, or is a Microsoft Store shortcut that runs nothing). Asked once, then remembered.
const cp = require('child_process');
let found = null;
const works = (cmd) => { try { const r = cp.spawnSync(cmd, ['--version'], { stdio: 'ignore', timeout: 8000 }); return !r.error && r.status === 0; } catch { return false; } };
const pythonCmd = () => found || (found = process.env.FORMA_PYTHON || (works('python3') ? 'python3' : works('python') ? 'python' : works('py') ? 'py' : 'python3'));
// Every test that serves the folder itself calls spawn('python3', ...). Swap in the command that works, in one place,
// so none of those files needs changing. On a computer with python3 this changes nothing.
const patchSpawn = () => {
  if (cp.__formaPy) return; cp.__formaPy = true;
  const spawn = cp.spawn;
  cp.spawn = function (cmd, ...rest) { return spawn.call(this, cmd === 'python3' ? pythonCmd() : cmd, ...rest); };
  try { require('module').syncBuiltinESMExports(); } catch {}
};
module.exports = { pythonCmd, patchSpawn };
