import type { Input } from "../playground.ts";

export function measurement(big: boolean, step: number): Input {
  const digits = String(19970 + step);
  return {
    schema: big ? '{"maximum":9007199254740992}' : '{"multipleOf":0.01}',
    value: big ? String(9007199254740990n + BigInt(step)) : digits.slice(0, -3) + "." + digits.slice(-3),
    formats: false,
  };
}

export const calendar = (year: number, page: number) => year + (page === 5 ? "-03-01" : "-02-" + (25 + page));
export const leap = (minute: number) => [Math.floor(minute / 60), minute % 60].map(n => String(n).padStart(2, "0")).join(":") + ":60Z";
export const formatInput = (format: string, text: string): Input => ({
  schema: JSON.stringify({ format }), value: JSON.stringify(text), formats: true,
});

export const customer = "https://example.org/customer";
export const address = "https://example.org/address";
export const orderSchema = { properties: { qty: { minimum: 1 }, buyer: { $ref: customer } } };
export const buyerSchema = { properties: { name: { minLength: 1 }, ship: { $ref: address } } };
export const addressSchema = { properties: { zip: { pattern: "^[0-9]{5}$" } } };

export function order(broken: number): Input {
  const ship = { zip: broken === 2 ? "10A01" : "10001" };
  const buyer = { name: broken === 1 ? "" : "Ada", ship };
  return {
    schema: JSON.stringify(orderSchema),
    documents: JSON.stringify({ [customer]: buyerSchema, [address]: addressSchema }),
    value: JSON.stringify({ qty: broken === 0 ? 0 : 1, buyer }),
    formats: false,
  };
}
