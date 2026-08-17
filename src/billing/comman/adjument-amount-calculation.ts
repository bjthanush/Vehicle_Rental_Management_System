export async function adjustmentAmountCalulations(currentAmount: number, discount: number, damage: number) {
    const total: number = currentAmount - discount + damage;
    return total;
}