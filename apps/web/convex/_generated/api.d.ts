/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as chatRules from "../chatRules.js";
import type * as chats from "../chats.js";
import type * as comments from "../comments.js";
import type * as crons from "../crons.js";
import type * as dictionary from "../dictionary.js";
import type * as dictionaryRules from "../dictionaryRules.js";
import type * as friends from "../friends.js";
import type * as http from "../http.js";
import type * as images from "../images.js";
import type * as markdown from "../markdown.js";
import type * as notifications from "../notifications.js";
import type * as notify from "../notify.js";
import type * as onboarding from "../onboarding.js";
import type * as openMobileApp from "../openMobileApp.js";
import type * as podInvites from "../podInvites.js";
import type * as podJoinRequests from "../podJoinRequests.js";
import type * as podPresence from "../podPresence.js";
import type * as podRules from "../podRules.js";
import type * as podSearch from "../podSearch.js";
import type * as podSettings from "../podSettings.js";
import type * as pods from "../pods.js";
import type * as posts from "../posts.js";
import type * as profileRules from "../profileRules.js";
import type * as profiles from "../profiles.js";
import type * as push from "../push.js";
import type * as pushRules from "../pushRules.js";
import type * as searchText from "../searchText.js";
import type * as userSettings from "../userSettings.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  chatRules: typeof chatRules;
  chats: typeof chats;
  comments: typeof comments;
  crons: typeof crons;
  dictionary: typeof dictionary;
  dictionaryRules: typeof dictionaryRules;
  friends: typeof friends;
  http: typeof http;
  images: typeof images;
  markdown: typeof markdown;
  notifications: typeof notifications;
  notify: typeof notify;
  onboarding: typeof onboarding;
  openMobileApp: typeof openMobileApp;
  podInvites: typeof podInvites;
  podJoinRequests: typeof podJoinRequests;
  podPresence: typeof podPresence;
  podRules: typeof podRules;
  podSearch: typeof podSearch;
  podSettings: typeof podSettings;
  pods: typeof pods;
  posts: typeof posts;
  profileRules: typeof profileRules;
  profiles: typeof profiles;
  push: typeof push;
  pushRules: typeof pushRules;
  searchText: typeof searchText;
  userSettings: typeof userSettings;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("@convex-dev/better-auth/_generated/component.js").ComponentApi<"betterAuth">;
  presence: import("@convex-dev/presence/_generated/component.js").ComponentApi<"presence">;
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
};
