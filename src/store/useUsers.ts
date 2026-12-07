import { create } from "zustand";
import type { UsersStore } from "../type/type";
import { supabase } from "../lib/supabase";

export const useUsers = create<UsersStore>((set) => ({
  users: [],

  getUsers: async () => {
    const { data, error } = await supabase.from("users").select(`
      *,
      class:classId (
        className
      )
    `);

    if (error) {
      console.log("error=", error);
      return;
    }

    set({ users: data });
  },

  changePassword: async (email, currentPassword, newPassword) => {
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    });

    if (loginError) {
      throw new Error("Current password is incorrect");
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;
  },
}));
