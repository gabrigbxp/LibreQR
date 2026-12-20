import { StoreProvider, VCalendar, setupStore, store } from "libreqr"

export const Empty = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            vCalendar: { ...store.getState().vCalendar, startDate: "2027-03-18T19:00", endDate: "2027-03-18T21:00" },
        })}
    >
        <VCalendar />
    </StoreProvider>
)

export const FilledEvent = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            vCalendar: {
                title: "Open-source meetup",
                description: "Lightning talks and pizza. Bring a laptop.",
                location: "Centro Cultural Kirchner, Buenos Aires",
                startDate: "2027-03-18T19:00",
                endDate: "2027-03-18T21:30",
                allDay: false,
                organizer: "LibreQR community",
                url: "https://github.com/gabrigbxp/LibreQR",
            },
        })}
    >
        <VCalendar />
    </StoreProvider>
)

export const AllDayEvent = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            vCalendar: {
                title: "Team offsite",
                description: "",
                location: "Tigre, Buenos Aires",
                startDate: "2027-04-09",
                endDate: "2027-04-10",
                allDay: true,
                organizer: "",
                url: "",
            },
        })}
    >
        <VCalendar />
    </StoreProvider>
)
