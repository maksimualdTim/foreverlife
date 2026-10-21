import { z } from 'zod';

type Translate = (key: string) => string;

export function createLoginSchema(
  isPhoneValid: (phone: string) => boolean,
  t: Translate,
) {
  return z.object({
    phone: z
      .string()
      .trim()
      .min(1, t('validation.required.phone'))
      .refine((phone) => isPhoneValid(phone), {
        message: t('validation.phone.invalid'),
      }),

    password: z
      .string()
      .min(1, t('validation.required.password'))
      .max(128, t('validation.passwordMax')),

    remember: z.boolean(),
  });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
