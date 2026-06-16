import Swal from 'sweetalert2';

export const toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer);
    toast.addEventListener('mouseleave', Swal.resumeTimer);
  }
});

export const showSuccess = (message: string) => {
  toast.fire({
    icon: 'success',
    title: message,
    background: '#fff',
    color: '#000',
    iconColor: '#10B981',
  });
};

export const showError = (message: string) => {
  toast.fire({
    icon: 'error',
    title: message,
    background: '#fff',
    color: '#000',
    iconColor: '#EF4444',
  });
};

export const confirmDelete = async (title: string, text: string) => {
  return Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#000',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Ya, Hapus!',
    cancelButtonText: 'Batal',
    reverseButtons: true,
    customClass: {
      popup: 'rounded-xl border shadow-sm',
      confirmButton: 'px-4 py-2 rounded-md font-medium',
      cancelButton: 'px-4 py-2 rounded-md font-medium'
    }
  });
};
