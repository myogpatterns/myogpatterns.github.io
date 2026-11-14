class Nav extends HTMLElement {
    constructor() {
      super();
    }

    connectedCallback() {
        this.innerHTML = `
        <nav id="nav" aria-label="Main navigation">
            <ul>
                <li class="links"><a href="/index.html">Patterns</a></li>
                <li class="links"><a href="/zerotohero.html">Getting Started</a></li>
                <li class="links"><a href="/fabrics.html">Fabrics</a></li>
                <li class="links"><a href="/hardware.html">Hardware</a></li>
                <li class="links"><a href="/map.html">MYOG Suppliers</a></li>
                <li class="menu">
                    <button class="icon" aria-expanded="false" aria-controls="nav-links" aria-label="Toggle menu" data-nav-toggle>
                        <i class="fa fa-compass fa-2x" aria-hidden="true"></i>
                    </button>
                </li>
            </ul>
        </nav>
        `;

        const toggle = this.querySelector('[data-nav-toggle]');
        const links = this.querySelectorAll('li.links');

        toggle.addEventListener('click', (event) => {
            event.preventDefault();
            const expanded = toggle.getAttribute('aria-expanded') === 'true';
            toggle.setAttribute('aria-expanded', String(!expanded));
            links.forEach((li) => {
                li.style.display = expanded ? 'none' : 'inline-flex';
            });
        });
    }
}
customElements.define('nav-template', Nav);
