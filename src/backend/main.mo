import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Order "mo:core/Order";

actor {
  /******** TYPE DEFINITIONS ********/

  type Festival = {
    id : Nat;
    name : Text;
    perFamilyAmount : Nat;
    startDate : Text;
    endDate : Text;
    organizers : Text;
    incharge : Text;
    createdAt : Int;
  };

  type Collection = {
    id : Nat;
    festivalId : Nat;
    familyName : Text;
    mobileNumber : Text;
    paidAmount : Nat;
    totalAmount : Nat;
    paymentType : Text;
    collectorName : Text;
    createdAt : Int;
  };

  type Expense = {
    id : Nat;
    festivalId : Nat;
    category : Text;
    description : Text;
    amount : Nat;
    createdAt : Int;
  };

  type Feedback = {
    id : Nat;
    rating : Nat;
    comment : Text;
    createdAt : Int;
  };

  type FestivalSummary = {
    festivalId : Nat;
    festivalName : Text;
    totalCollected : Nat;
    totalExpenses : Nat;
    balance : Nat;
    collectionCount : Nat;
  };

  module FestivalSummary {
    public func compare(summary1 : FestivalSummary, summary2 : FestivalSummary) : Order.Order {
      Nat.compare(summary1.festivalId, summary2.festivalId);
    };
  };

  /******** STORAGE ********/

  var nextFestivalId = 1;
  var nextCollectionId = 1;
  var nextExpenseId = 1;
  var nextFeedbackId = 1;

  let festivals = Map.empty<Nat, Festival>();
  let collections = Map.empty<Nat, Collection>();
  let expenses = Map.empty<Nat, Expense>();
  let feedbackEntries = Map.empty<Nat, Feedback>();

  /******** FESTIVAL MANAGEMENT ********/

  public shared ({ caller }) func createFestival(
    name : Text,
    perFamilyAmount : Nat,
    startDate : Text,
    endDate : Text,
    organizers : Text,
    incharge : Text,
  ) : async Nat {
    let createdAt = Time.now();
    let festival : Festival = {
      id = nextFestivalId;
      name;
      perFamilyAmount;
      startDate;
      endDate;
      organizers;
      incharge;
      createdAt;
    };
    festivals.add(nextFestivalId, festival);
    nextFestivalId += 1;
    festival.id;
  };

  public query ({ caller }) func getFestivals() : async [Festival] {
    festivals.values().toArray();
  };

  public query ({ caller }) func getFestival(id : Nat) : async Festival {
    switch (festivals.get(id)) {
      case (null) { Runtime.trap("Festival not found") };
      case (?festival) { festival };
    };
  };

  public shared ({ caller }) func deleteFestival(id : Nat) : async () {
    festivals.remove(id);
  };

  /******** COLLECTIONS MANAGEMENT ********/

  public shared ({ caller }) func createCollection(
    festivalId : Nat,
    familyName : Text,
    mobileNumber : Text,
    paidAmount : Nat,
    paymentType : Text,
    collectorName : Text,
  ) : async Nat {
    let totalAmount = switch (festivals.get(festivalId)) {
      case (null) { Runtime.trap("Festival not found") };
      case (?festival) { festival.perFamilyAmount };
    };

    let createdAt = Time.now();
    let collection : Collection = {
      id = nextCollectionId;
      festivalId;
      familyName;
      mobileNumber;
      paidAmount;
      totalAmount;
      paymentType;
      collectorName;
      createdAt;
    };
    collections.add(nextCollectionId, collection);
    nextCollectionId += 1;
    collection.id;
  };

  public query ({ caller }) func getCollections() : async [Collection] {
    collections.values().toArray();
  };

  public query ({ caller }) func getCollection(id : Nat) : async Collection {
    switch (collections.get(id)) {
      case (null) { Runtime.trap("Collection not found") };
      case (?collection) { collection };
    };
  };

  public query ({ caller }) func getCollectionsByFestival(festivalId : Nat) : async [Collection] {
    collections.values().toArray().filter(func(c) { c.festivalId == festivalId });
  };

  public shared ({ caller }) func deleteCollection(id : Nat) : async () {
    collections.remove(id);
  };

  /******** EXPENSES MANAGEMENT ********/

  public shared ({ caller }) func createExpense(
    festivalId : Nat,
    category : Text,
    description : Text,
    amount : Nat,
  ) : async Nat {
    let createdAt = Time.now();
    let expense : Expense = {
      id = nextExpenseId;
      festivalId;
      category;
      description;
      amount;
      createdAt;
    };
    expenses.add(nextExpenseId, expense);
    nextExpenseId += 1;
    expense.id;
  };

  public query ({ caller }) func getExpenses() : async [Expense] {
    expenses.values().toArray();
  };

  public query ({ caller }) func getExpense(id : Nat) : async Expense {
    switch (expenses.get(id)) {
      case (null) { Runtime.trap("Expense not found") };
      case (?expense) { expense };
    };
  };

  public query ({ caller }) func getExpensesByFestival(festivalId : Nat) : async [Expense] {
    expenses.values().toArray().filter(func(e) { e.festivalId == festivalId });
  };

  public shared ({ caller }) func deleteExpense(id : Nat) : async () {
    expenses.remove(id);
  };

  /******** FESTIVAL SUMMARY ********/

  public query ({ caller }) func getAllFestivalSummaries() : async [FestivalSummary] {
    let summaries = festivals.values().toArray().map(
      func(festival) {
        let festivalId = festival.id;
        let festivalName = festival.name;
        let collectionsForFestival = collections.values().toArray().filter(func(c) { c.festivalId == festivalId });
        let expensesForFestival = expenses.values().toArray().filter(func(e) { e.festivalId == festivalId });
        let totalCollected = collectionsForFestival.foldLeft(0, func(acc, c) { acc + c.paidAmount });
        let totalExpenses = expensesForFestival.foldLeft(0, func(acc, e) { acc + e.amount });
        let balance = if (totalCollected > totalExpenses) { totalCollected - totalExpenses } else {
          totalExpenses - totalCollected;
        };
        let collectionCount = collectionsForFestival.size();
        {
          festivalId;
          festivalName;
          totalCollected;
          totalExpenses;
          balance;
          collectionCount;
        };
      }
    );

    summaries.sort();
  };

  public query ({ caller }) func getFestivalSummary(festivalId : Nat) : async FestivalSummary {
    let festival = switch (festivals.get(festivalId)) {
      case (null) { Runtime.trap("Festival not found") };
      case (?f) { f };
    };

    let collectionsForFestival = collections.values().toArray().filter(func(c) { c.festivalId == festivalId });
    let expensesForFestival = expenses.values().toArray().filter(func(e) { e.festivalId == festivalId });
    let totalCollected = collectionsForFestival.foldLeft(0, func(acc, c) { acc + c.paidAmount });
    let totalExpenses = expensesForFestival.foldLeft(0, func(acc, e) { acc + e.amount });
    let balance = if (totalCollected > totalExpenses) { totalCollected - totalExpenses } else {
      totalExpenses - totalCollected;
    };
    let collectionCount = collectionsForFestival.size();

    {
      festivalId;
      festivalName = festival.name;
      totalCollected;
      totalExpenses;
      balance;
      collectionCount;
    };
  };

  /******** FEEDBACK MANAGEMENT ********/

  public shared ({ caller }) func submitFeedback(rating : Nat, comment : Text) : async Nat {
    if (rating < 1 or rating > 5) {
      Runtime.trap("Rating must be between 1 and 5");
    };
    let createdAt = Time.now();
    let feedback : Feedback = {
      id = nextFeedbackId;
      rating;
      comment;
      createdAt;
    };
    feedbackEntries.add(nextFeedbackId, feedback);
    nextFeedbackId += 1;
    feedback.id;
  };

  public query ({ caller }) func getFeedback() : async [Feedback] {
    feedbackEntries.values().toArray();
  };

  public shared ({ caller }) func deleteFeedback(id : Nat) : async () {
    feedbackEntries.remove(id);
  };
};
