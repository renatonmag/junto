/** Whether the user is editing their profile, in the dialog of UserMenu. Shared, so that other components can open it. */
export function useEditingProfile() {
  return useState('editing-profile', () => false)
}
