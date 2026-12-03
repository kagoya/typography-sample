import { editor } from '@animatorkit/editor';
import './dev-editor.css';

// Imported only during Vite development; never included in the production build.
export function initDevEditor({ getCues, editScene, leaveEditor }) {
  const bar = document.createElement('section');
  bar.className = 'dev-editor-bar'; bar.setAttribute('aria-label', 'ローカル編集ツール');
  const label = document.createElement('label'); label.htmlFor = 'dev-scene'; label.textContent = '編集する場面';
  const select = document.createElement('select'); select.id = 'dev-scene';
  getCues().forEach((cue, index) => {
    const option = document.createElement('option'); option.value = index;
    option.textContent = `${String(index + 1).padStart(2, '0')}　${cue.text}`; select.append(option);
  });
  try {
    const previous = Number(sessionStorage.getItem('typography-editor-scene'));
    if (Number.isInteger(previous) && previous >= 0 && previous < getCues().length) select.value = previous;
  } catch {}
  const edit = document.createElement('button'); edit.textContent = 'エディターで調整';
  const finish = document.createElement('button'); finish.textContent = '通常再生に戻る';
  const help = document.createElement('p');
  help.textContent = '場面を選んで調整。SAVE後はソースへ保存され、画面が自動更新されます。公開サイトへの反映はビルドとアップロード後です。';
  bar.append(label, select, edit, finish, help);
  document.querySelector('.presentation').before(bar);
  editor.config({
    defaultLayout: { editorVisible: true, timelineVisible: true, timelineHeight: 280, timelinesOpen: true },
    defaultPlayback: { loop: true },
    onToggle: visible => { if (!visible) leaveEditor(); },
  });
  function selectScene() {
    try { sessionStorage.setItem('typography-editor-scene', select.value); } catch {}
    const id = editScene(Number(select.value));
    editor.config({ defaultLayout: { editorVisible: true, timelineVisible: true } });
    editor.select(id);
  }
  edit.addEventListener('click', selectScene);
  select.addEventListener('change', selectScene);
  finish.addEventListener('click', () => {
    leaveEditor(); editor.config({ defaultLayout: { editorVisible: false } });
    document.getElementById('status').textContent = '通常の作品再生に戻りました。';
  });
  selectScene();
}
