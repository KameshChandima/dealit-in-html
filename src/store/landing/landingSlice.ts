import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { LotItem } from "@/components/landing/LotDetailModal";

export type LandingItem = LotItem;

type LandingState = {
    items: LandingItem[];
    activeIndex: number;
    detailsOpen: boolean;
};

const initialState: LandingState = {
    items: [],
    activeIndex: 0,
    detailsOpen: false,
};

const landingSlice = createSlice({
    name: "landing",
    initialState,
    reducers: {
        setItems(state, action: PayloadAction<LandingItem[]>) {
            state.items = action.payload;
            if (state.activeIndex >= state.items.length) state.activeIndex = 0;
        },
        setActive(state, action: PayloadAction<number>) {
            if (!state.items.length) return;
            const n = action.payload;
            state.activeIndex = ((n % state.items.length) + state.items.length) % state.items.length;
        },
        next(state) {
            if (!state.items.length) return;
            state.activeIndex = (state.activeIndex + 1) % state.items.length;
        },
        prev(state) {
            if (!state.items.length) return;
            state.activeIndex = (state.activeIndex - 1 + state.items.length) % state.items.length;
        },
        openDetails(state) {
            state.detailsOpen = true;
        },
        closeDetails(state) {
            state.detailsOpen = false;
        },
    },
});

export const { setItems, setActive, next, prev, openDetails, closeDetails } = landingSlice.actions;
export default landingSlice.reducer;
