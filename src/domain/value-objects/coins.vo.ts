export type Coin = 5 | 10 | 20 | 50 | 100;
export const AllowedCoins: Coin[] = [5, 10, 20, 50, 100];

export class Coins {
  static isAllowed(value: number): value is Coin {
    return AllowedCoins.includes(value as Coin);
  }

  static makeChange(cents: number): Record<Coin, number> {
    const result = { 5: 0, 10: 0, 20: 0, 50: 0, 100: 0 } as Record<Coin, number>;
    for (const coin of [...AllowedCoins].reverse()) {
      const n = Math.floor(cents / coin);
      result[coin] = n;
      cents -= n * coin;
    }
    return result;
  }
}


