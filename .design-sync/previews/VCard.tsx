import { StoreProvider, VCard, setupStore, store } from "libreqr"

export const Empty = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "en" } })}>
        <VCard />
    </StoreProvider>
)

export const FilledContact = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            vCard: {
                firstName: "Lucia",
                lastName: "Fernandez",
                organization: "Estudio Norte",
                title: "Product Designer",
                phone: "+54 11 5555 0142",
                email: "lucia@estudionorte.com",
                website: "https://estudionorte.com",
                address: { street: "Av. Corrientes 1234", city: "Buenos Aires", state: "CABA", zipCode: "C1043", country: "Argentina" },
                note: "Met at the design meetup",
            },
        })}
    >
        <VCard />
    </StoreProvider>
)
