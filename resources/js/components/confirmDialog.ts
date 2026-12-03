type ConfirmDialogOptions = {
    title?: string;
    text?: string;
    confirmLabel?: string;
};

export async function confirmDialog({
    title = 'Are you sure?',
    text,
    confirmLabel = 'Confirm',
}: ConfirmDialogOptions = {}): Promise<boolean> {
    const [{ default: Swal }] = await Promise.all([
        import('sweetalert2'),
        import('sweetalert2/dist/sweetalert2.min.css'),
    ]);

    const { isConfirmed } = await Swal.fire({
        icon: 'warning',
        title,
        text,
        showCancelButton: true,
        reverseButtons: true,
        focusCancel: true,
        confirmButtonText: confirmLabel,
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#4b5563',
    });

    return isConfirmed;
}
