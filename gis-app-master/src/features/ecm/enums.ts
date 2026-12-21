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
