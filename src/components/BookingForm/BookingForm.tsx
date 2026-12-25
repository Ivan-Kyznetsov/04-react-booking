import styles from "./BookingForm.module.css";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Room } from "@/types/room";
import { useEffect, useId } from "react";
import { toast } from "sonner";
import { createBooking } from "@/services/bookingService";

type BookingFormProps = {
  rooms: Room[];
};

const bookingSchema = z.object({
  roomId: z.string().min(1, { error: "Select a room" }),

  name: z
    .string()
    .trim()
    .min(2, { error: "At least 2 characters" })
    .max(50, { error: "Up to 50 characters" }),

  phone: z.string().regex(/^\+380\d{9}$/, {
    error: "Use the format +380XXXXXXXXX",
  }),

  email: z.email({ error: "Enter a valid email" }).or(z.literal("")),

  date: z
    .string()
    .min(1, { error: "Select a date" })
    .refine((date) => date >= new Date().toLocaleDateString("en-CA"), {
      error: "This date is in the past",
    }),

  guests: z.coerce.number().min(1, { error: "At least 1 guest" }),

  mealPlan: z.string().min(1, { error: "Choose a meal plan" }),

  extras: z.array(z.string()),

  comment: z.string().trim().max(200, { error: "Up to 200 characters" }),
});

type BookingFormData = z.infer<typeof bookingSchema>;

export function BookingForm({ rooms }: BookingFormProps) {
  "use no memo";

  const fieldId = useId();

  const ids = {
    room: `${fieldId}-room`,
    name: `${fieldId}-name`,
    phone: `${fieldId}-phone`,
    email: `${fieldId}-email`,
    date: `${fieldId}-date`,
    guests: `${fieldId}-guests`,
    comment: `${fieldId}-comment`,
  };

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    mode: "onTouched",
    defaultValues: {
      roomId: "",
      name: "",
      phone: "",
      email: "",
      date: "",
      guests: 1,
      mealPlan: "",
      extras: [],
      comment: "",
    },
  });

  async function handleFormSubmit(data: BookingFormData) {
    try {
      const booking = await createBooking(data);

      toast.success(`Booking created: ${booking.name}, ${booking.date}`);
    } catch {
      setError("root", {
        type: "server",
        message: "Could not create the booking.",
      });
    }
  }

  useEffect(() => {
    if (isSubmitSuccessful) {
      reset();
    }
  }, [isSubmitSuccessful, reset]);

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <div className={styles.field}>
        <label className={styles.label} htmlFor={ids.room}>
          Room
        </label>

        <select className={styles.input} id={ids.room} {...register("roomId")}>
          <option value="">Select a room</option>

          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name} · up to {room.capacity} guests
            </option>
          ))}
        </select>

        {errors.roomId && (
          <p className={styles.error}>{errors.roomId.message}</p>
        )}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={ids.name}>
            Guest name
          </label>
          <input
            className={styles.input}
            id={ids.name}
            type="text"
            {...register("name")}
          />
          {errors.name && <p className={styles.error}>{errors.name.message}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={ids.phone}>
            Phone
          </label>
          <input
            className={styles.input}
            id={ids.phone}
            type="tel"
            placeholder="+380671234567"
            {...register("phone")}
          />
          {errors.phone && (
            <p className={styles.error}>{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={ids.email}>
          Email (optional)
        </label>
        <input
          className={styles.input}
          id={ids.email}
          type="email"
          {...register("email")}
        />
        {errors.email && <p className={styles.error}>{errors.email.message}</p>}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={ids.date}>
            Check-in date
          </label>
          <input
            className={styles.input}
            id={ids.date}
            type="date"
            {...register("date")}
          />
          {errors.date && <p className={styles.error}>{errors.date.message}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={ids.guests}>
            Guests
          </label>
          <input
            className={styles.input}
            id={ids.guests}
            type="number"
            {...register("guests")}
          />
          {errors.guests && (
            <p className={styles.error}>{errors.guests.message}</p>
          )}
        </div>
      </div>

      <fieldset className={styles.group}>
        <legend className={styles.label}>Meal plan</legend>
        <div className={styles.options}>
          <label className={styles.option}>
            <input type="radio" value="room-only" {...register("mealPlan")} />
            Room only
          </label>
          <label className={styles.option}>
            <input
              type="radio"
              value="breakfast-only"
              {...register("mealPlan")}
            />
            Breakfast
          </label>
          <label className={styles.option}>
            <input
              type="radio"
              value="breakfast-dinner"
              {...register("mealPlan")}
            />
            Breakfast and dinner
          </label>
        </div>
        {errors.mealPlan && (
          <p className={styles.error}>{errors.mealPlan.message}</p>
        )}
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.label}>Extras (optional)</legend>
        <div className={styles.options}>
          <label className={styles.option}>
            <input type="checkbox" value="parking" {...register("extras")} />
            Parking
          </label>
          <label className={styles.option}>
            <input type="checkbox" value="baby-cot" {...register("extras")} />
            Baby cot
          </label>
          <label className={styles.option}>
            <input
              type="checkbox"
              value="late-check-in"
              {...register("extras")}
            />
            Late check-in
          </label>
        </div>
      </fieldset>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={ids.comment}>
          Comment (optional)
        </label>
        <textarea
          className={styles.textarea}
          id={ids.comment}
          {...register("comment")}
        />
        {errors.comment && (
          <p className={styles.error}>{errors.comment.message}</p>
        )}
      </div>

      {errors.root && <p className={styles.formError}>{errors.root.message}</p>}

      <button className={styles.button} type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Booking..." : "Book"}
      </button>
    </form>
  );
}
