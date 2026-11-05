const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatMoney = (n: number) => money.format(n);
export const formatDate = (iso: string) => new Date(iso).toLocaleString();
