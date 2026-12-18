export enum MethodologyStatus {
  InProgress = 1,
  SubmittedToDd = 2,
  SubmittedToDirector = 3,
  SubmittedToDg = 4,
  ApprovedByDg = 5,
  ReferredBackToAd = 6,
  ReferredBackToDd = 7,
  ReferredBackToDirector = 8,
  Issued = 9,
}

export enum MethodologyTab {
  All = "all",
  SubmittedByAd = "submittedByAd",
  SubmittedToDirector = "submittedToDirector",
  ApprovedByDg = "approvedByDg",
  ReferbackByDirector = "referbackByDirector",
  ReferbackToAd = "referbackToAd",
  Issued = "issued",
}

export enum MethodologyAction {
  Submit = "submit",
  Forward = "forward",
  ReferBack = "referBack",
  Approve = "approve",
  Issue = "issue",
}

export enum MethodologyDrawerMode {
  Act = "act",
  History = "history",
}
