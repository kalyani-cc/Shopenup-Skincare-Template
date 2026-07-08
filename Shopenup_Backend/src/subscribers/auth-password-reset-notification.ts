// import type { SubscriberArgs, SubscriberConfig } from "@shopenup/shopenup";
// import { ContainerRegistrationKeys, Modules } from "@shopenup/framework/utils";
// import type { CustomerDTO } from "@shopenup/framework/types";

// export default async function sendPasswordResetNotification({
//   event: { data },
//   container,
// }: SubscriberArgs<{ entity_id: string; token: string; actor_type: string }>) {
//   const query = container.resolve(ContainerRegistrationKeys.QUERY);
//   const notificationModuleService = container.resolve(Modules.NOTIFICATION);

//   const isCustomer = data.actor_type === "customer" || data.actor_type === "logged-in-customer";
  
//   const fields = [
//     "id",
//     "email",
//     "first_name",
//     "last_name",
//   ] as const satisfies (keyof CustomerDTO)[];

//   const { data: customers } = await query.graph({
//     entity: isCustomer ? "customer" : "user",
//     fields,
//     filters: { email: data.entity_id },
//   });
//   const customer = customers[0] as Pick<CustomerDTO, (typeof fields)[number]>;

//   await notificationModuleService.createNotifications({
//     to: customer.email,
//     channel: "email",
//     template:
//       data.actor_type === "logged-in-customer"
//         ? "auth-password-reset"
//         : process.env.SENDGRID_CUSTOM_FORGET_PASSWORD_TEMP_ID,
//     data: 
//     { 
//       customer, 
//       store_name: process.env.STORE_NAME, 
//       store_url: `${isCustomer ? process.env.STOREFRONT_URL : `${process.env.BACKEND_URL}/app`}/reset-password?email=${customer.email}&token=${data.token}`, 
//       // token: data.token 
//     },
//   });
// }

// export const config: SubscriberConfig = {
//   event: "auth.password_reset",
// };


// src/subscribers/password-reset.ts
import type { SubscriberArgs, SubscriberConfig } from "@shopenup/shopenup";
import { ContainerRegistrationKeys, Modules } from "@shopenup/framework/utils";
import type { CustomerDTO } from "@shopenup/framework/types";

type ResetAccount = Pick<
  CustomerDTO,
  "id" | "email" | "first_name" | "last_name"
>;

async function resolveResetAccount(
  container: SubscriberArgs<{ entity_id: string }>["container"],
  isCustomer: boolean,
  entityId: string
): Promise<ResetAccount | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const fields = ["id", "email", "first_name", "last_name"] as const satisfies (keyof CustomerDTO)[];

  const { data: fromGraph } = await query.graph({
    entity: isCustomer ? "customer" : "user",
    fields,
    filters: { email: entityId },
  });

  const graphAccount = fromGraph[0] as ResetAccount | undefined;
  if (graphAccount?.email) {
    return graphAccount;
  }

  if (isCustomer) {
    const customerModuleService = container.resolve(Modules.CUSTOMER);
    const customers = await customerModuleService.listCustomers({ email: entityId });
    return customers[0] ?? null;
  }

  const userModuleService = container.resolve(Modules.USER);
  const usersByEmail = await userModuleService.listUsers({ email: entityId });
  if (usersByEmail[0]?.email) {
    return usersByEmail[0];
  }

  if (!entityId.includes("@")) {
    try {
      return await userModuleService.retrieveUser(entityId);
    } catch {
      return null;
    }
  }

  // Admin auth uses email as provider entity_id; graph user lookup may still fail.
  return {
    id: entityId,
    email: entityId,
    first_name: null,
    last_name: null,
  };
}

export default async function sendPasswordResetNotification({
  event: { data },
  container,
}: SubscriberArgs<{ entity_id: string; token: string; actor_type: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);

  try {
    const notificationModuleService = container.resolve(Modules.NOTIFICATION);

    const isCustomer =
      data.actor_type === "customer" ||
      data.actor_type === "logged-in-customer";

    const account = await resolveResetAccount(container, isCustomer, data.entity_id);

    if (!account?.email) {
      logger.warn(
        `[password-reset] No ${isCustomer ? "customer" : "admin user"} found for ${data.entity_id}. Email not sent.`
      );
      return;
    }

    const subject = `Reset your password, ${account.first_name || account.email} 🔒`;
    const frontendUrl = (process.env.STOREFRONT_URL || "")
      .replace(/[,\/\s]+$/, "")
      .trim();
    const backendUrl = (process.env.BACKEND_URL || "")
      .replace(/[,\/\s]+$/, "")
      .trim();
    const baseUrl = isCustomer ? frontendUrl : `${backendUrl}/app`;
    const resetUrl = `${baseUrl}/reset-password?email=${encodeURIComponent(account.email)}&token=${data.token}`;

    await notificationModuleService.createNotifications({
      to: account.email,
      channel: "email",
      template: "auth-password-reset",
      data: {
        subject,
        customer: {
          ...account,
          first_name: account.first_name || account.email.split("@")[0],
        },
        store_name: process.env.STORE_NAME || "Shopenup",
        store_url: resetUrl,
      },
    });

    logger.info(
      `[password-reset] Reset email queued for ${account.email} (${isCustomer ? "customer" : "admin"})`
    );
  } catch (error) {
    logger.error("[password-reset] Failed to send reset email:", error);
  }
}

export const config: SubscriberConfig = {
  event: "auth.password_reset",
};
