import type { Input } from "../playground.ts";

export function measurement(big: boolean, step: number): Input {
  const digits = String(19970 + step);
  return {
    schema: big ? '{"maximum":9007199254740992}' : '{"multipleOf":0.01}',
    value: big ? String(9007199254740990n + BigInt(step)) : digits.slice(0, -3) + "." + digits.slice(-3),
    formats: false,
  };
}

export const slip = {
  type: "object", required: ["sku", "price"],
  properties: {
    sku: { type: "string", pattern: "^[A-Z]{3}-[0-9]+$" },
    price: { type: "number", multipleOf: 0.01 },
  },
};

export const customer = "https://example.org/customer";
export const address = "https://example.org/address";
const orderSchema = { properties: { price: { multipleOf: 0.01 }, customer: { $ref: customer } } };
const customerSchema = { properties: { name: { minLength: 1 }, address: { $ref: address } } };
const addressSchema = { properties: { zip: { pattern: "^[0-9]{5}$" } } };

export function order(broken: number): Input {
  const addressValue = { zip: broken === 2 ? "10A01" : "10001" };
  const buyer = { name: broken === 1 ? "" : "Ada", address: addressValue };
  return {
    schema: JSON.stringify(orderSchema),
    documents: JSON.stringify({ [customer]: customerSchema, [address]: addressSchema }),
    value: JSON.stringify({ price: broken === 0 ? 19.999 : 19.99, customer: buyer }),
    formats: false,
  };
}
