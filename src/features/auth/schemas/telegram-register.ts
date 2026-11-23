import { z } from 'zod';

type Translate = (key: string) => string;

/** Registration after a first Telegram sign-in: the phone number comes from Telegram. */
export const createTelegramRegisterSchema = (t: Translate) =>
  z.object({
    sponsorId: z
      .number()
      .int()
      .positive()
      .optional()
      .refine((value): value is number => value !== undefined, {
        message: t('validation.signup.sponsor.required'),
      }),

    firstName: z
      .string()
      .trim()
      .min(1, t('validation.signup.firstName.required'))
      .max(50, t('validation.nameMax')),

    lastName: z
      .string()
      .trim()
      .min(1, t('validation.signup.lastName.required'))
      .max(50, t('validation.nameMax')),

    // Not z.literal(true): the unchecked box is false until accepted.
    agreementAccepted: z.boolean().refine((value) => value === true, {
      message: t('validation.signup.agreement.required'),
    }),
  });

export type TelegramRegisterSchema = ReturnType<
  typeof createTelegramRegisterSchema
>;

export type TelegramRegisterFormValues = z.input<TelegramRegisterSchema>;

export type TelegramRegisterSubmitValues = z.output<TelegramRegisterSchema>;
