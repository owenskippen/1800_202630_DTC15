// Shared footer, used on every page as <site-footer></site-footer>.
// A custom HTML element: the footer is written once here instead of copied into every page,
// so changing it here changes it everywhere.
class MainFooter extends HTMLElement {
  constructor() {
    super();
    this.renderFooter();
  }

  // Put the footer's HTML inside the <site-footer> tag
  renderFooter() {
    this.innerHTML = `
            <!-- Footer: single source of truth -->
            <footer class="site-footer">
                <p>DTC15 Online-Safety App &middot; COMP 1800, BCIT</p>
            </footer>
        `;
  }
}

// Tell the browser that <site-footer> means this class
customElements.define("site-footer", MainFooter);
