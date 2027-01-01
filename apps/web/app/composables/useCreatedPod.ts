/** The ID of the pod the user just created, until its page opens and offers to invite people. */
export function useCreatedPod() {
  return useState<string | null>('created-pod', () => null)
}
