// La landing muestra un solo campo, fijo: San Alfonso.
export function useEstablishmentStore() {
  return { activeId: "2" as string | null, activeName: "San Alfonso", setActive: (_id: string, _nombre: string) => {} };
}
