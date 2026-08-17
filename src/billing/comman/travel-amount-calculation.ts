export async function totalAmountCalulations(distance: number, ratePerDay: number, discount: number, damage: number) {
    const value: number = distance * ratePerDay / 100;
    const total: number = value -discount + damage;
    return total;
}