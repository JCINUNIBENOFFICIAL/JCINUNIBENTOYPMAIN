import { toypPageData } from './data/data.js';

// Dropdown menu functionality
document.addEventListener('DOMContentLoaded', function() {
  renderTOYPContent(toypPageData);

  // Mobile navigation toggle (this file is an ES module, so avoid inline handlers).
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('nav');

  if (menuToggle && nav) {
    const setMenuOpen = (isOpen) => {
      nav.classList.toggle('active', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      menuToggle.textContent = isOpen ? '×' : '☰';

      if (!isOpen) {
        nav.querySelectorAll('.dropdown.active').forEach(dropdown => {
          dropdown.classList.remove('active');
        });
      }
    };

    setMenuOpen(false);

    menuToggle.addEventListener('click', function() {
      setMenuOpen(!nav.classList.contains('active'));
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', function() {
        // The TOYP Directors parent link expands its submenu; it does not navigate.
        const parentDropdown = link.closest('.dropdown');
        if (parentDropdown && parentDropdown.querySelector(':scope > a') === link) {
          return;
        }

        if (window.matchMedia('(max-width: 768px)').matches) {
          setMenuOpen(false);
        }
      });
    });

    document.addEventListener('click', function(event) {
      const clickedInsideNav = nav.contains(event.target);
      const clickedToggle = menuToggle.contains(event.target);

      if (
        window.matchMedia('(max-width: 768px)').matches &&
        nav.classList.contains('active') &&
        !clickedInsideNav &&
        !clickedToggle
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function(event) {
      if (event.key === 'Escape' && nav.classList.contains('active')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  const dropdowns = document.querySelectorAll('.dropdown');
  
  dropdowns.forEach(dropdown => {
    const link = dropdown.querySelector('a');
    
    // Toggle dropdown on click
    link.addEventListener('click', function(e) {
      e.preventDefault();
      dropdown.classList.toggle('active');
      
      // Close other dropdowns
      dropdowns.forEach(other => {
        if (other !== dropdown) {
          other.classList.remove('active');
        }
      });
    });
  });
  
  // Close dropdowns when clicking outside their parent item.
  document.addEventListener('click', function(e) {
    dropdowns.forEach(dropdown => {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove('active');
      }
    });
  });
});

function renderTOYPContent(data) {
  const slider = document.querySelector('[data-toyp-images]');
  const messagesContainer = document.querySelector('[data-toyp-messages]');

  if (!data || !slider || !messagesContainer) {
    return;
  }

  const currentYear = new Date().getFullYear();
  const season = `${currentYear}/${currentYear + 1}`;

  for (let copy = 0; copy < 2; copy += 1) {
    data.images.forEach((image) => {
      const figure = document.createElement('figure');
      const img = document.createElement('img');
      img.src = image.picture;
      img.alt = `${season} ${image.name}`;
      figure.appendChild(img);
      slider.appendChild(figure);
    });
  }

  data.messages.forEach((message, index) => {
    const image = data.images.find((item) => item.name === message.imageName);
    if (!image) {
      throw new Error(`No image found for ${message.imageName}`);
    }

    if (index > 0) {
      const divider = document.createElement('hr');
      divider.className = 'divider-line';
      messagesContainer.appendChild(divider);
    }

    const messageSection = document.createElement('div');
    messageSection.className =
      index === 0 ? 'president-message' : 'toypdirector-message';

    const imageContainer = document.createElement('div');
    imageContainer.className = 'message-left';
    const img = document.createElement('img');
    img.src = image.picture;
    img.alt = `${season} ${image.name}`;
    imageContainer.appendChild(img);

    const content = document.createElement('div');
    content.className = 'message-right';
    const title = document.createElement('h2');
    title.textContent = message.title;
    content.appendChild(title);

    message.paragraphs.forEach((paragraph) => {
      const element = document.createElement('p');
      const text = paragraph.text.replace(/\{\{season\}\}/g, season);
      if (paragraph.emphasis) {
        const emphasisText = paragraph.emphasis.replace(/\{\{season\}\}/g, season);
        const emphasisStart = text.indexOf(emphasisText);
        if (emphasisStart === -1) {
          element.textContent = text;
          content.appendChild(element);
          return;
        }
        element.appendChild(
          document.createTextNode(text.slice(0, emphasisStart)),
        );
        const emphasis = document.createElement('strong');
        emphasis.textContent = emphasisText;
        element.appendChild(emphasis);
        element.appendChild(
          document.createTextNode(
            text.slice(emphasisStart + emphasisText.length),
          ),
        );
      } else {
        element.textContent = text;
      }
      content.appendChild(element);
    });

    const signature = document.createElement('p');
    signature.className = 'signed';
    message.signature.forEach((line, lineIndex) => {
      if (lineIndex > 0) {
        signature.appendChild(document.createElement('br'));
      }
      signature.appendChild(
        document.createTextNode(line.replace(/\{\{season\}\}/g, season)),
      );
    });
    content.appendChild(signature);

    messageSection.appendChild(imageContainer);
    messageSection.appendChild(content);
    messagesContainer.appendChild(messageSection);
  });
}

window.addEventListener('load', function() {
  var preloader = document.getElementById('creative-preloader');
  if (preloader) {
    preloader.style.display = 'none';
  }
});

const today = new Date();
const currentYear = today.getFullYear();

document.querySelector('.year').innerHTML = currentYear;