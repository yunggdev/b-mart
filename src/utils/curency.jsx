export const convertIdr = (data) => {
    const num = Number(data) || 0;
    const idr = new Intl.NumberFormat('id-ID', { currency: 'IDR' });
    return `Rp ${idr.format(num)}`;
};
