export enum EcmKind {
  Pre = "pre",
  Ecm = "ecm",
}

export enum EcmStatus {
  InProgress = 1,
  Rescheduled = 2,
  Cancelled = 3,
  Cleared = 4,
}

export enum EcmDecision {
  Pending = 0,
  Cleared = 1,
  Deferred = 2,
}

export enum SneType {
  Posts = 1,
  Cost = 2,
  Both = 3,
}

export enum EcmRole {
  Dd = "dd",
  Ad = "ad",
  Viewer = "viewer",
}

export enum EcmListId {
  PreUpcoming = "preup",
  Upcoming = "upcoming",
}

export enum EcmDialogMode {
  Create = "create",
  Edit = "edit",
}

export enum PreEcmFormSlot {
  Reminder1 = 1,
  Reminder2 = 2,
  Reminder3 = 3,
  FirstLetterToPnd = 4,
  SecondLetterToPnd = 5,
  Presentation = 6,
  WorkingPaper = 7,
}

export enum PreEcmFormStep {
  Efoas = 1,
  Letters = 2,
  Documents = 3,
}
