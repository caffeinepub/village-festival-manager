import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Festival {
    id: bigint;
    incharge: string;
    perFamilyAmount: bigint;
    endDate: string;
    name: string;
    createdAt: bigint;
    organizers: string;
    startDate: string;
}
export interface FestivalSummary {
    balance: bigint;
    collectionCount: bigint;
    totalCollected: bigint;
    totalExpenses: bigint;
    festivalId: bigint;
    festivalName: string;
}
export interface Expense {
    id: bigint;
    createdAt: bigint;
    description: string;
    festivalId: bigint;
    category: string;
    amount: bigint;
}
export interface Collection {
    id: bigint;
    familyName: string;
    createdAt: bigint;
    mobileNumber: string;
    collectorName: string;
    festivalId: bigint;
    totalAmount: bigint;
    paymentType: string;
    paidAmount: bigint;
}
export interface Feedback {
    id: bigint;
    createdAt: bigint;
    comment: string;
    rating: bigint;
}
export interface backendInterface {
    /**
     * / ****** COLLECTIONS MANAGEMENT *******
     */
    createCollection(festivalId: bigint, familyName: string, mobileNumber: string, paidAmount: bigint, paymentType: string, collectorName: string): Promise<bigint>;
    /**
     * / ****** EXPENSES MANAGEMENT *******
     */
    createExpense(festivalId: bigint, category: string, description: string, amount: bigint): Promise<bigint>;
    /**
     * / ****** FESTIVAL MANAGEMENT *******
     */
    createFestival(name: string, perFamilyAmount: bigint, startDate: string, endDate: string, organizers: string, incharge: string): Promise<bigint>;
    deleteCollection(id: bigint): Promise<void>;
    deleteExpense(id: bigint): Promise<void>;
    deleteFeedback(id: bigint): Promise<void>;
    deleteFestival(id: bigint): Promise<void>;
    /**
     * / ****** FESTIVAL SUMMARY *******
     */
    getAllFestivalSummaries(): Promise<Array<FestivalSummary>>;
    getCollection(id: bigint): Promise<Collection>;
    getCollections(): Promise<Array<Collection>>;
    getCollectionsByFestival(festivalId: bigint): Promise<Array<Collection>>;
    getExpense(id: bigint): Promise<Expense>;
    getExpenses(): Promise<Array<Expense>>;
    getExpensesByFestival(festivalId: bigint): Promise<Array<Expense>>;
    getFeedback(): Promise<Array<Feedback>>;
    getFestival(id: bigint): Promise<Festival>;
    getFestivalSummary(festivalId: bigint): Promise<FestivalSummary>;
    getFestivals(): Promise<Array<Festival>>;
    /**
     * / ****** FEEDBACK MANAGEMENT *******
     */
    submitFeedback(rating: bigint, comment: string): Promise<bigint>;
}
