import Swal from "sweetalert2";

/**
 * Dialog konfirmasi berbasis SweetAlert2, menggantikan `window.confirm` bawaan
 * browser (yang tidak bisa distilasi dan terlihat usang) di semua tombol hapus/aksi
 * berisiko. Tombol konfirmasi berwarna merah karena selalu dipakai untuk aksi
 * destruktif (hapus data).
 */
export function confirmAction(options: {
  title: string;
  text?: string;
  confirmButtonText?: string;
}): Promise<boolean> {
  return Swal.fire({
    title: options.title,
    text: options.text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: options.confirmButtonText ?? "Ya, Hapus",
    cancelButtonText: "Batal",
    reverseButtons: true,
    focusCancel: true,
    buttonsStyling: false,
    customClass: {
      popup: "app-swal-popup",
      icon: "app-swal-icon",
      title: "app-swal-title",
      htmlContainer: "app-swal-text",
      actions: "app-swal-actions",
      confirmButton: "app-swal-confirm",
      cancelButton: "app-swal-cancel",
    },
  }).then((result) => result.isConfirmed);
}
