import { eq, type InferInsertModel, type InferSelectModel } from "drizzle-orm";
import type { Database } from "../connection";
import { user } from "../schemas/users";

export type SelectUserType = InferSelectModel<typeof user>;
export type InsertUserType = InferInsertModel<typeof user>;

export const UserEvents = {
	USER_CREATED: "user.created",
	USER_DELETED: "user.deleted",
	USER_UPDATED: "user.updated",
};

export type UserEvents = typeof UserEvents;

export default async function getUserById(db: Database, userId: string) {
	const getUser = await db.select().from(user).where(eq(user.id, userId)).get();
	return getUser;
}

export async function createUser(
	db: Database,
	userData: InsertUserType,
): Promise<InsertUserType> {
	const newUser = await db.insert(user).values(userData).returning();
	console.log("newuser", newUser);
	return newUser[0];
}

export async function updateUser(
	db: Database,
	userId: string,
	updateData: Partial<InsertUserType>,
): Promise<InsertUserType> {
	const existingUser = await getUserById(db, userId);
	if (!existingUser) {
		throw new Error(`User with id ${userId} not found`);
	}

	const updateFields = Object.fromEntries(
		Object.entries(updateData).filter(
			([key, value]) =>
				existingUser[key as keyof typeof existingUser] !== value &&
				key !== "type" &&
				key !== "id",
		),
	);

	if (Object.keys(updateFields).length === 0) {
		return existingUser;
	}

	const updatedUser = await db
		.update(user)
		.set({ ...updateFields, updatedAt: new Date() })
		.where(eq(user.id, userId))
		.returning();

	return updatedUser[0];
}

export async function deleteUser(db: Database, userId: string): Promise<void> {
	const existingUser = await getUserById(db, userId);
	if (!existingUser) {
		throw new Error(`User with id ${userId} not found`);
	}

	await db.delete(user).where(eq(user.id, userId));
}

export async function handleUserEvent(
	db: Database,
	eventType: UserEvents[keyof UserEvents],
	userData: InsertUserType | SelectUserType,
): Promise<InsertUserType | void> {
	switch (eventType) {
		case UserEvents.USER_CREATED:
			return createUser(db, userData);
		case UserEvents.USER_UPDATED:
			return updateUser(db, userData.id, userData);
		case UserEvents.USER_DELETED:
			return deleteUser(db, userData.id);
		default:
			throw new Error(`Unknown event type: ${eventType}`);
	}
}
