import { User } from '../types';

/**
 * Extracts the other user's name from a 1-on-1 chat's user list.
 * This is a pure function that relies only on its inputs.
 *
 * @param loggedUser The currently logged-in user object.
 * @param users The array of two users in the chat.
 * @returns The name of the other participant, or an empty string if inputs are invalid.
 */
export const getSender = (loggedUser: User | undefined, users: User[]): User | null => {
  if (!loggedUser?._id || !users || users.length !== 2) {
    return null;
  }
  const otherUser = users.find(user => user._id !== loggedUser._id);

  return otherUser || null;
};

/**
 * Extracts the full user object of the other participant in a 1-on-1 chat.
 * @param loggedUser The currently logged-in user object.
 * @param users The array of two users in the chat.
 * @returns The full user object of the other participant, or null if not found.
 */
export const getSenderFull = (loggedUser: User | undefined, users: User[]): User | null => {
  if (!loggedUser?._id || !users || users.length < 2) {
    return null;
  }
  return users.find((user) => user._id !== loggedUser._id) || null;
};