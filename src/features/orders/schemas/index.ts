import { z } from "zod";

export const ShippingAddressSchema = z.object({
  recipientName: z
    .string()
    .trim()
    .min(2, "Tên người nhận không được để trống")
    .max(150, "Tên người nhận tối đa 150 ký tự"),
  phone: z
    .string()
    .trim()
    .regex(
      /^(0|\+84)[3|5|7|8|9][0-9]{8}$/,
      "Số điện thoại không đúng định dạng (VD: 0987654321)"
    ),
  province: z
    .string()
    .trim()
    .min(1, "Tỉnh/Thành phố không được để trống")
    .max(100),
  district: z
    .string()
    .trim()
    .min(1, "Quận/Huyện không được để trống")
    .max(100),
  ward: z.string().trim().min(1, "Phường/Xã không được để trống").max(100),
  street: z
    .string()
    .trim()
    .min(3, "Địa chỉ chi tiết không được để trống")
    .max(255),
  note: z.string().trim().optional(),
});

export const CreateOrderSchema = z.object({
  shippingAddress: ShippingAddressSchema,
  cartItemIds: z.array(z.string().uuid()).optional(),
  items: z
    .array(
      z.object({
        variantId: z.string().uuid(),
        quantity: z.number().int().min(1),
      })
    )
    .optional(),
  paymentMethod: z.enum(["COD", "VNPAY", "MOMO", "BANK_TRANSFER"]),
  note: z.string().trim().max(500).optional(),
});

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
