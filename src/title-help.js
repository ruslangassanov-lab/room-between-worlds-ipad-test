// The title owns this dialog. Removing #departure also removes its listeners.
(() => {
  const button = document.getElementById('instructions');
  const guide = document.getElementById('guide');
  button.onclick = () => guide.showModal();
  document.getElementById('close-guide').onclick = () => guide.close();
  guide.onclose = () => button.focus({preventScroll:true});
  button.disabled = false;
})();
