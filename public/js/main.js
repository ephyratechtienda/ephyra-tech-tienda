document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.style.display === 'flex';
      links.style.display = open ? 'none' : 'flex';
      links.style.flexDirection = 'column';
      links.style.position = 'absolute';
      links.style.top = '64px';
      links.style.left = '0';
      links.style.right = '0';
      links.style.background = 'var(--base)';
      links.style.padding = '18px 24px';
      links.style.borderBottom = '1px solid var(--border)';
    });
  }

  document.querySelectorAll('[data-confirm]').forEach(form => {
    form.addEventListener('submit', (e) => {
      const msg = form.getAttribute('data-confirm');
      if (!confirm(msg)) e.preventDefault();
    });
  });

  document.querySelectorAll('.alert').forEach(alert => {
    setTimeout(() => { alert.style.transition = 'opacity .4s ease'; alert.style.opacity = '0'; }, 4000);
  });
});
