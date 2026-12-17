/* Маршрутизация по #/страница */
const App = {
  routes: { home: Views.home, tasks: Views.tasks, budget: Views.budget, guests: Views.guests, data: Views.data },
  render() {
    const name = (location.hash.replace(/^#\//, '') || 'home').split('?')[0];
    const key = this.routes[name] ? name : 'home';
    document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.dataset.route === key));
    const view = document.getElementById('view');
    view.innerHTML = '';
    this.routes[key].render(view);
    window.scrollTo(0, 0);
  }
};
window.addEventListener('hashchange', () => App.render());
App.render();
