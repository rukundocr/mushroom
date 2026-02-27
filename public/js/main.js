// Sidebar toggle for mobile
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');

  // Sidebar toggle logic (Universal)
  if (toggle && sidebar) {
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.innerWidth > 1024) {
        // Desktop: Toggle collapse (pushes/pulls content)
        sidebar.classList.toggle('closed');
      } else {
        // Mobile: Toggle overlay
        sidebar.classList.toggle('mobile-open');
      }
    });

    // Close mobile sidebar when clicking outside
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 1024 &&
        !sidebar.contains(e.target) &&
        !toggle.contains(e.target) &&
        sidebar.classList.contains('mobile-open')) {
        sidebar.classList.remove('mobile-open');
      }
    });
  }

  // Project Modal Logic
  const projectModal = document.getElementById('projectModal');
  const openProjectModal = document.getElementById('openProjectModal');
  const closeModal = document.querySelector('.close-modal');
  const startDateInput = document.getElementById('startDateInput');

  if (openProjectModal && projectModal) {
    openProjectModal.addEventListener('click', () => {
      projectModal.style.display = 'block';

      // Set default date to today
      if (startDateInput) {
        const today = new Date().toISOString().split('T')[0];
        startDateInput.value = today;
      }
    });

    closeModal.addEventListener('click', () => {
      projectModal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
      if (event.target == projectModal) {
        projectModal.style.display = 'none';
      }
    });
  }

  // Edit Project Modal Logic
  const editProjectModal = document.getElementById('editProjectModal');
  const editBtns = document.querySelectorAll('.edit-btn');
  const editClose = document.querySelector('.edit-close');
  const editForm = document.getElementById('editProjectForm');

  if (editBtns.length > 0 && editProjectModal) {
    editBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const name = btn.getAttribute('data-name');
        const species = btn.getAttribute('data-species');
        const seeds = btn.getAttribute('data-seeds');
        const dateRaw = btn.getAttribute('data-date');

        // Format date to YYYY-MM-DD for input
        let dateValue = '';
        if (dateRaw) {
          dateValue = new Date(dateRaw).toISOString().split('T')[0];
        }

        // Fill form
        document.getElementById('edit_name').value = name;
        document.getElementById('edit_species').value = species;
        document.getElementById('edit_seedCount').value = seeds;
        document.getElementById('edit_startDate').value = dateValue;

        // Update form action
        editForm.action = `/projects/${id}?_method=PUT`;

        editProjectModal.style.display = 'block';
      });
    });

    if (editClose) {
      editClose.addEventListener('click', () => {
        editProjectModal.style.display = 'none';
      });
    }

    window.addEventListener('click', (event) => {
      if (event.target == editProjectModal) {
        editProjectModal.style.display = 'none';
      }
    });
  }
});


