// Generated from api/upstream.yaml by npm run generate:api. Do not edit.
export type paths = {
    "/api/v1/profiles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List profiles
         * @description Database catalog ordered by (name, id), with filters bound to forward/backward cursors. Changes apply to new sessions; accepted sessions retain their account and execution snapshot.
         */
        get: operations["get_profiles"];
        put?: never;
        /** Create profile */
        post: operations["create_profile"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/profiles/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        /** Read profile */
        get: operations["get_profile"];
        put?: never;
        post?: never;
        /** Delete profile */
        delete: operations["delete_profile"];
        options?: never;
        head?: never;
        /** Update profile */
        patch: operations["update_profile"];
        trace?: never;
    };
    "/api/v1/llm-accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List llm-accounts
         * @description Database catalog ordered by (name, id), with filters bound to forward/backward cursors. Changes apply to new sessions; accepted sessions retain their account and execution snapshot.
         */
        get: operations["get_llm_accounts"];
        put?: never;
        /** Create llm account */
        post: operations["create_llm_account"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/llm-accounts/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        /** Read llm account */
        get: operations["get_llm_account"];
        put?: never;
        post?: never;
        /** Delete llm account */
        delete: operations["delete_llm_account"];
        options?: never;
        head?: never;
        /** Update llm account */
        patch: operations["update_llm_account"];
        trace?: never;
    };
    "/api/v1/credential-stores": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List configured credential store names */
        get: operations["get_credential_stores"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/llm-accounts/{id}/api-key": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        get?: never;
        /** Replace an account API key */
        put: operations["replace_api_key"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/llm-accounts/{id}/auth-file": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        /** Read the account authorization file */
        get: operations["get_auth_file"];
        /** Conditionally replace the account authorization file */
        put: operations["replace_auth_file"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/templates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List registered templates
         * @description Database catalog ordered by (name, id). Filters are bound to opaque forward/backward cursors; no provider calls. New sessions require an exact active name supporting the profile harness. Changes do not affect accepted sessions or idempotent replays.
         */
        get: operations["get_templates"];
        put?: never;
        /**
         * Register an own-project AgentBox template
         * @description Requires successful alias and tag lookups. Browser writes require the configured Origin and X-Orpheus-CSRF header set to 1. Active records become available to new sessions immediately, without restarting API or worker.
         */
        post: operations["create_template"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/templates/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        /** Read a registered template */
        get: operations["get_template"];
        put?: never;
        post?: never;
        /**
         * Delete an Orpheus catalog record
         * @description Does not modify AgentBox or accepted sessions. Browser writes require Origin and X-Orpheus-CSRF.
         */
        delete: operations["delete_template"];
        options?: never;
        head?: never;
        /**
         * Update template harnesses, activity or description
         * @description Name and tag are immutable. Supplying harnesses replaces the entire list. Empty or whitespace-only descriptions become null. No AgentBox lookup. Browser writes require Origin and X-Orpheus-CSRF.
         */
        patch: operations["update_template"];
        trace?: never;
    };
    "/api/v1/services": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List configured services
         * @description Returns a page ordered by service code. Cursors are bound to the filters. No provider or credential lookups are performed.
         */
        get: operations["get_services"];
        put?: never;
        /**
         * Create a service
         * @description The service code is immutable. Browser writes require the configured Origin and X-Orpheus-CSRF header set to 1. The credentials map returns role-to-environment assignments. Only secrets are write-only.
         */
        post: operations["create_service"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/services/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        /** Read a registered service */
        get: operations["get_service"];
        put?: never;
        post?: never;
        /**
         * Delete an Orpheus catalog record
         * @description Selected codes remain available in session and run history. Browser writes require Origin and X-Orpheus-CSRF.
         */
        delete: operations["delete_service"];
        options?: never;
        head?: never;
        /**
         * Update service settings or credentials
         * @description Maps replace previous assignments. Secrets update individual fields. Clear broker when switching to direct. Browser writes require Origin and X-Orpheus-CSRF.
         */
        patch: operations["update_service"];
        trace?: never;
    };
    "/api/v1/accounts/limits": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Current provider limits by account
         * @description Read-only snapshot from worker observations. Does not contact the provider or refresh credentials. Responses use Cache-Control no-store.
         */
        get: operations["get_account_limits"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/overview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Dashboard analytics snapshot
         * @description Counts and usage of runs accepted during [from,to), the same totals per namespace, plus current active sessions. All timestamps are UTC.
         */
        get: operations["get_analytics_overview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read browser authentication state
         * @description Public browser state; Authorization is ignored. Invalid cookies are cleared. All responses use Cache-Control no-store.
         */
        get: operations["auth_session"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Start SP-initiated SAML login
         * @description SAML mode only; otherwise 404 auth_not_enabled. next must be a local absolute path (not auth routes); default /api/v1/auth/session. No Host or proxy header trust.
         */
        get: operations["browser_login"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/callback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Consume a signed SAML HTTP-POST response
         * @description SAML mode only. Body is application/x-www-form-urlencoded with exactly one SAMLResponse and RelayState, at most 1 MiB. One-time request and browser nonce are required. Unsolicited responses are rejected.
         */
        post: operations["browser_callback"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Revoke the local browser session
         * @description Requires the configured Origin and X-Orpheus-CSRF header equal to 1. Idempotent; clears the cookie. Does not terminate the IdP session.
         */
        post: operations["browser_logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/saml/metadata": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read service provider metadata */
        get: operations["saml_metadata"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/runs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List All Runs
         * @description List All Runs
         */
        get: operations["list_all_runs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Sessions
         * @description List Sessions
         */
        get: operations["list_sessions"];
        put?: never;
        /**
         * Create Session
         * @description Create Session
         */
        post: operations["create_session"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{sid}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Session
         * @description Read Session
         */
        get: operations["get_session"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{sid}/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Events
         * @description Events
         */
        get: operations["get_events"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{sid}/events/stream": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Stream Events
         * @description Stream Events
         */
        get: operations["stream_events"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{sid}/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * History
         * @description History
         */
        get: operations["get_history"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{sid}/runs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Runs
         * @description List Runs
         */
        get: operations["list_runs"];
        put?: never;
        /**
         * Create Run
         * @description Create a subsequent run. Sessions created with allow_multiple_runs=false reject this operation with 409 multiple_runs_not_allowed. Deleting, deleted or unavailable environments reject new input with 409 session_unavailable; create a new session with the required context. If external sandbox loss is discovered after acceptance, the run fails asynchronously with sandbox_lost. An initial resume that exceeds the sandbox provisioning deadline fails with sandbox_resume_timeout during preparation. Idempotent replay of an accepted request returns the original acceptance, regardless of sandbox state.
         */
        post: operations["create_run"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{sid}/runs/{rid}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Run
         * @description Read Run
         */
        get: operations["get_run"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{sid}/runs/{rid}/broker-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List broker requests for a run
         * @description List broker requests for a run in request ID order. A cursor continues
         *     from the last returned ID. Concurrent writes can commit out of order.
         *     Refresh loaded pages from the beginning to include late entries.
         */
        get: operations["list_broker_requests"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{sid}/runs/{rid}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cancel Run
         * @description Cancel Run
         */
        post: operations["cancel_run"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{sid}/runs/{rid}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send Message
         * @description Send Message
         */
        post: operations["send_message"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
};
export type webhooks = Record<string, never>;
export type components = {
    schemas: {
        OpenCodeProfile: {
            /** @description Native variant ID supported by the selected OpenCode model. */
            variant?: string;
        };
        CodexProfile: {
            /** @enum {string} */
            effort?: CodexProfileEffort;
            /** @enum {string} */
            summary?: CodexProfileSummary;
            /** @enum {string} */
            personality?: CodexProfilePersonality;
            service_tier?: string;
        };
        Profile: {
            /** Format: uuid */
            id: string;
            name: string;
            description: string | null;
            /** @enum {string} */
            harness: ProfileHarness;
            /** Format: uuid */
            account_id: string;
            account_name: string;
            account_active: boolean;
            active: boolean;
            available: boolean;
            model: string;
            codex: components["schemas"]["CodexProfile"];
            opencode?: components["schemas"]["OpenCodeProfile"];
            instructions: string;
        };
        Profiles: {
            items: components["schemas"]["Profile"][];
            next_cursor: string | null;
            prev_cursor: string | null;
        };
        CreateProfile: {
            name: string;
            /** Format: uuid */
            account_id: string;
            description?: string | null;
            model: string;
            instructions?: string;
            codex?: components["schemas"]["CodexProfile"];
            opencode?: components["schemas"]["OpenCodeProfile"];
            /** @default true */
            active: boolean;
        };
        UpdateProfile: {
            /** Format: uuid */
            account_id?: string;
            description?: string | null;
            model?: string;
            instructions?: string;
            opencode?: {
                variant?: string | null;
            } | null;
            codex?: {
                /** @enum {string|null} */
                effort?: "none" | "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "ultra" | null;
                /** @enum {string|null} */
                summary?: "auto" | "concise" | "detailed" | "none" | null;
                /** @enum {string|null} */
                personality?: "none" | "friendly" | "pragmatic" | null;
                service_tier?: string | null;
            } | null;
            active?: boolean;
        };
        LLMAccount: {
            /** Format: uuid */
            id: string;
            name: string;
            /** @enum {string} */
            harness: LLMAccountHarness;
            /** @description Native model integration ID. Required for OpenCode API keys and inferred from the OpenCode Console account file for OAuth. */
            provider: string;
            /** @enum {string} */
            auth_mode: LLMAccountAuth_mode;
            active: boolean;
            credential_store: string | null;
            profiles: string[];
        };
        LLMAccountDetails: {
            /** Format: uuid */
            id: string;
            name: string;
            /** @enum {string} */
            harness: LLMAccountDetailsHarness;
            /** @description Native model integration ID. Required for OpenCode API keys and inferred from the OpenCode Console account file for OAuth. */
            provider: string;
            /** @enum {string} */
            auth_mode: LLMAccountDetailsAuth_mode;
            active: boolean;
            credential_store: string | null;
            profiles: string[];
            api_key_mask: string | null;
        };
        LLMAccounts: {
            items: components["schemas"]["LLMAccount"][];
            next_cursor: string | null;
            prev_cursor: string | null;
        };
        AuthFile: {
            [key: string]: unknown;
        };
        CreateLLMAccount: {
            name: string;
            /** @enum {string} */
            harness: CreateLLMAccountHarness;
            /** @description Native model integration ID. Required for OpenCode API keys and inferred from the OpenCode Console account file for OAuth. */
            provider?: string;
            /** @enum {string} */
            auth_mode: CreateLLMAccountAuth_mode;
            /** @default true */
            active: boolean;
            credential_store?: string;
            auth_file?: components["schemas"]["AuthFile"];
            api_key?: string;
        };
        UpdateLLMAccount: {
            name?: string;
            active?: boolean;
        };
        ReplaceAPIKey: {
            api_key: string;
        };
        CredentialStores: {
            items: string[];
        };
        /** @description Harnesses supported by this sandbox image. Order is insignificant. */
        TemplateHarnesses: TemplateHarnesses[];
        Template: {
            harnesses: components["schemas"]["TemplateHarnesses"];
            /** Format: uuid */
            id: string;
            /** @description Exact normalized reference including the optional tag. */
            name: string;
            template_name: string;
            tag: string | null;
            description: string | null;
            active: boolean;
        };
        Templates: {
            items: components["schemas"]["Template"][];
            next_cursor: string | null;
            prev_cursor: string | null;
        };
        CreateTemplate: {
            harnesses: components["schemas"]["TemplateHarnesses"];
            /** @description Own-project alias, optionally prefixed by its team slug. Normalized to lowercase. */
            template_name: string;
            /** @description Normalized to lowercase; UUID build references are rejected. Omission or null checks default but stores an untagged reference. */
            tag?: string | null;
            description?: string | null;
            /** @default true */
            active: boolean;
        };
        UpdateTemplate: {
            harnesses?: components["schemas"]["TemplateHarnesses"];
            description?: string | null;
            active?: boolean;
        };
        /** @description Unique service codes. Order is insignificant on input. Admission rejects unknown codes. Responses return sorted selections. */
        ServiceCodes: string[];
        ServiceRef: {
            code: string;
            /**
             * Format: uuid
             * @description Catalog ID at admission if still available.
             */
            id: string | null;
        };
        ServiceBroker: {
            /** @enum {string} */
            auth: ServiceBrokerAuth;
            header?: string;
        } | null;
        Service: {
            code: string;
            name: string;
            description: string;
            /** @enum {string} */
            delivery: ServiceDelivery;
            broker: components["schemas"]["ServiceBroker"];
            /** Format: uuid */
            id: string;
            /** @description Sorted client environment variable names. */
            env_names: string[];
        };
        ServiceDetails: {
            code: string;
            name: string;
            description: string;
            /** @enum {string} */
            delivery: ServiceDetailsDelivery;
            broker: components["schemas"]["ServiceBroker"];
            /** Format: uuid */
            id: string;
            /** @description Sorted client environment variable names. */
            env_names: string[];
            endpoint: string;
            environment: {
                [key: string]: string | {
                    /** @enum {string} */
                    from: ServiceDetailsEnvironmentOneOf1From;
                };
            };
            credentials: {
                [key: string]: string;
            };
            /** Format: date-time */
            created_at: string;
            /** Format: date-time */
            updated_at: string;
        };
        CreateService: {
            code: string;
            name: string;
            description: string;
            /** @enum {string} */
            delivery: CreateServiceDelivery;
            broker?: components["schemas"]["ServiceBroker"];
            endpoint: string;
            environment: {
                [key: string]: string | {
                    /** @enum {string} */
                    from: CreateServiceEnvironmentOneOf1From;
                };
            };
            credentials?: {
                [key: string]: string;
            };
            secrets?: {
                [key: string]: string;
            };
        };
        UpdateService: {
            name?: string;
            description?: string;
            /** @enum {string} */
            delivery?: UpdateServiceDelivery;
            broker?: components["schemas"]["ServiceBroker"];
            endpoint?: string;
            environment?: {
                [key: string]: string | {
                    /** @enum {string} */
                    from: UpdateServiceEnvironmentOneOf1From;
                };
            };
            credentials?: {
                [key: string]: string;
            };
            secrets?: {
                [key: string]: string;
            };
        };
        Services: {
            items: components["schemas"]["Service"][];
            next_cursor: string | null;
            prev_cursor: string | null;
        };
        AccountLimitWindow: {
            /** Format: double */
            used_percent: number;
            /** Format: double */
            remaining_percent: number;
            window_minutes: number | null;
            /** Format: date-time */
            resets_at: string | null;
        };
        AccountLimitBucket: {
            limit_id: string;
            limit_name: string | null;
            plan_type: string | null;
            rate_limit_reached_type: string | null;
            primary: components["schemas"]["AccountLimitWindow"] | null;
            secondary: components["schemas"]["AccountLimitWindow"] | null;
        };
        AccountLimitItem: {
            account_id: string;
            profiles: string[];
            /** @enum {string} */
            state: AccountLimitItemState;
            /** Format: date-time */
            observed_at: string | null;
            /** Format: date-time */
            last_attempt_at: string | null;
            error_code: AccountLimitItemError_codeAnyOf0 | null;
            buckets: components["schemas"]["AccountLimitBucket"][];
            /** @description Available earned rate-limit resets for the account; null when unknown. Uses the same observation time and freshness state as the quota windows. */
            reset_credits_available: number | null;
        };
        AccountLimits: {
            /** Format: date-time */
            as_of: string;
            stale_after_seconds: number;
            items: components["schemas"]["AccountLimitItem"][];
        };
        StatusCounts: {
            /** Format: int64 */
            accepted: number;
            /** Format: int64 */
            starting: number;
            /** Format: int64 */
            running: number;
            /** Format: int64 */
            cancelling: number;
            /** Format: int64 */
            finalizing: number;
            /** Format: int64 */
            completed: number;
            /** Format: int64 */
            failed: number;
            /** Format: int64 */
            cancelled: number;
        };
        /** @description Totals for runs accepted in the period. Cached input and reasoning output are included in input and output respectively. The breakdown is recorded only since collection began; historical usage is not reconstructed. Decimal strings preserve values beyond JavaScript Number precision. */
        AggregateUsage: {
            input_tokens: string;
            cached_input_tokens: string;
            output_tokens: string;
            reasoning_output_tokens: string;
            total_tokens: string;
        };
        AnalyticsBucket: {
            /** Format: date-time */
            from: string;
            /** Format: date-time */
            to: string;
            /** Format: int64 */
            runs_count: number;
            by_status: components["schemas"]["StatusCounts"];
        };
        AnalyticsOverview: {
            /** Format: date-time */
            as_of: string;
            /** Format: date-time */
            from: string;
            /** Format: date-time */
            to: string;
            /** @enum {string} */
            bucket: AnalyticsOverviewBucket;
            timezone: string;
            namespace: string | null;
            current: {
                /** Format: int64 */
                active_sessions: number;
            };
            /** @description Runs accepted during [from,to), including their latest recorded usage and full lifetime through as_of. */
            period: {
                /** Format: int64 */
                runs_count: number;
                by_status: components["schemas"]["StatusCounts"];
                usage: components["schemas"]["AggregateUsage"];
                /** Format: double */
                runtime_seconds: number;
            };
            series: components["schemas"]["AnalyticsBucket"][];
            /** @description The period's runs grouped by session namespace, most runs first; null is the group of sessions without a namespace. The groups add up to period. */
            namespaces: components["schemas"]["AnalyticsNamespace"][];
        };
        /** @description Runs accepted during [from,to) whose session has this namespace, with the same definitions as period. */
        AnalyticsNamespace: {
            namespace: string | null;
            /** Format: int64 */
            runs_count: number;
            by_status: components["schemas"]["StatusCounts"];
            usage: components["schemas"]["AggregateUsage"];
            /** Format: double */
            runtime_seconds: number;
        };
        BrowserAuthSession: {
            /** @enum {string} */
            mode: BrowserAuthSessionMode;
            authenticated: boolean;
            read_access: boolean;
            user: {
                display_name: string;
            } | null;
            /** Format: date-time */
            expires_at: string | null;
        };
        /** @enum {string} */
        RunStatus: RunStatus;
        /** Accepted */
        Accepted: {
            /**
             * Message Id
             * Format: uuid
             * @description ID of the last accepted message in the ordered batch.
             */
            message_id: string;
            /**
             * Run Id
             * Format: uuid
             */
            run_id: string;
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
        };
        /** AgentConfiguration */
        AgentConfiguration: {
            opencode?: components["schemas"]["OpenCodeProfile"];
            /** Instructions */
            instructions: string;
            /** Model */
            model: string;
            /** Profile */
            profile: string;
        };
        /** AgentInput */
        AgentInput: {
            /**
             * Instructions
             * @default
             */
            instructions: string;
            /** Model */
            model?: string;
            /** Profile */
            profile: string;
        };
        /** Cancelled */
        Cancelled: {
            /**
             * Run Id
             * Format: uuid
             */
            run_id: string;
            status: components["schemas"]["RunStatus"];
        };
        /** Configuration */
        Configuration: {
            agent: components["schemas"]["AgentConfiguration"];
            hooks: components["schemas"]["HooksConfiguration"];
            limits: components["schemas"]["Limits"];
            sandbox: components["schemas"]["SandboxConfiguration"];
        };
        /** ConfigurationInput */
        ConfigurationInput: {
            agent: components["schemas"]["AgentInput"];
            hooks?: components["schemas"]["HooksInput"];
            limits?: components["schemas"]["LimitsInput"];
            sandbox: components["schemas"]["SandboxInput"];
        };
        /** CreateSession */
        CreateSession: {
            /**
             * @description Immutable session policy. If false, only the run created with the session is allowed and its sandbox is deleted after completion, failure or cancellation. If true, the sandbox is paused for subsequent runs until its retention period expires. Recovery and messages within the current run are allowed in either mode.
             * @default false
             */
            allow_multiple_runs: boolean;
            /** @description Logical integration or workflow name. Opaque identifier, 1–128 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization. */
            namespace?: string;
            /** @description Source-qualified external object key; not unique across sessions. Opaque identifier, 1–512 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization. */
            external_key?: string;
            /** @description Opaque input snapshot version for the first run; does not deduplicate requests. Opaque identifier, 1–256 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization. */
            input_fingerprint?: string;
            configuration: components["schemas"]["ConfigurationInput"];
            /** @description Ordered user messages accepted atomically. The last starts the run; earlier messages are injected into the agent context first. */
            messages: components["schemas"]["TextMessage"][];
            /** @description Explicit environment variables for the first run's before_run and after_run hooks only. Override session sources with the same names; never passed to the harness, after_create, or before_remove. */
            env?: {
                [key: string]: string;
            };
            /** @description Services available only to this run's before_run and after_run hooks, as with run env_from. Never passed to the harness, after_create, or before_remove. */
            services?: components["schemas"]["ServiceCodes"];
            /** @description Allowlisted orchestrator environment variable names for the first run's before_run and after_run hooks only. Resolved before each hook; override session sources and are never passed to the harness, after_create, or before_remove. */
            env_from?: string[];
        };
        /** Error */
        Error: {
            /** Code */
            code: string;
            /** @description Identifier of the internal diagnostic log for this error, when available. It does not grant access to logs. */
            diagnostic_id?: string | null;
            /** Details */
            details: components["schemas"]["ErrorDetail"][];
            /**
             * Message
             * @description Human-readable error message. Harness execution failures include the original harness message and additional details when available; otherwise a generic message is returned.
             */
            message: string;
            /** Phase */
            phase: ErrorPhaseAnyOf0 | null;
        };
        /**
         * ErrorDetail
         * @description Validation paths start with body, header, query, or path. Hook execution errors identify configuration.hooks.<name>; codes never contain input values or native validator messages.
         */
        ErrorDetail: {
            /**
             * Code
             * @enum {string}
             */
            code: ErrorDetailCode;
            /** Path */
            path: (string | number)[];
        };
        /** ErrorResponse */
        ErrorResponse: {
            error: components["schemas"]["Error"];
        };
        /** @description Ascending bytewise sort key within a session. Compare keys as opaque ASCII strings. History pages and history update events expose the key for the same object version. A position correction can change its key. */
        HistorySortKey: string;
        /** @description Completed context compaction observed by the harness. The timestamp is the first registration in Orpheus. */
        Compaction: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            session_id: string;
            /** Format: uuid */
            run_id: string;
            /** @description Native position when known. A later observation may supply a missing position. */
            position: components["schemas"]["Position"] | null;
            registered_sequence: string;
            /** Format: date-time */
            created_at: string;
        };
        CompactionEvent: {
            sort_key: components["schemas"]["HistorySortKey"];
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            data: components["schemas"]["Compaction"];
            /** Id */
            id: string;
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            type: CompactionEventType;
        };
        /** CompactionItem */
        CompactionItem: {
            sort_key: components["schemas"]["HistorySortKey"];
            compaction: components["schemas"]["Compaction"];
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            type: CompactionItemType;
        };
        Event: components["schemas"]["RunEvent"] | components["schemas"]["CompactionEvent"] | components["schemas"]["MessageEvent"] | components["schemas"]["ToolCallEvent"] | components["schemas"]["SandboxEvent"];
        /** EventPage */
        EventPage: {
            /** Has More */
            has_more: boolean;
            /** Items */
            items: components["schemas"]["Event"][];
            /** Next Cursor */
            next_cursor: string;
        };
        HooksConfiguration: {
            after_create?: string;
            before_run?: string;
            after_run?: string;
            before_remove?: string;
            timeout_seconds: number;
        };
        HooksInput: {
            /** @description Executable script text with a shebang; runs once after workspace creation. */
            after_create?: string;
            /** @description Executable script text with a shebang; runs before every assignment. */
            before_run?: string;
            /** @description Executable script text with a shebang; runs after confirmed agent completion, before sandbox pause or deletion. */
            after_run?: string;
            /** @description Reserved for future use; never called, including before automatic sandbox deletion. */
            before_remove?: string;
            /**
             * @description Timeout for each hook invocation.
             * @default 300
             */
            timeout_seconds: number;
        };
        HookResult: {
            /** @description Sorted names passed by Orpheus for the confirmed start of this hook script. Null if unknown. */
            env_names: string[] | null;
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            name: HookResultName;
            /** @enum {string} */
            status: HookResultStatus;
            started_at: string | null;
            deadline_at: string | null;
            finished_at: string | null;
            exit_code: number | null;
            signal: number | null;
            output: components["schemas"]["TextResult"] | components["schemas"]["TruncatedResult"] | null;
            /** @enum {string} */
            output_completeness: HookResultOutput_completeness;
            truncation_reason: HookResultTruncation_reasonAnyOf0 | null;
            error: components["schemas"]["Error"] | null;
        };
        /** HistoryPage */
        HistoryPage: {
            /** Event Cursor */
            event_cursor: string;
            /** Items */
            items: (components["schemas"]["CompactionItem"] | components["schemas"]["MessageItem"] | components["schemas"]["ToolItem"])[];
            /** Next Cursor */
            next_cursor: string | null;
        };
        /** JSONResult */
        JSONResult: {
            /** Original Bytes */
            original_bytes: number | null;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            type: JSONResultType;
            /** Value */
            value: unknown;
        };
        /** LimitsInput */
        LimitsInput: {
            /**
             * Format: int64
             * @description Session-wide input and output token budget. Omission uses DEFAULT_MAX_SESSION_TOKENS (100000000 by default); explicit null is invalid.
             */
            max_session_tokens?: number;
            /**
             * Run Timeout Seconds
             * @description Agent execution deadline, independent of the periodically renewed sandbox timeout. AgentBox plan limits on uninterrupted sandbox lifetime still apply.
             * @default 3600
             */
            run_timeout_seconds: number;
        };
        /** Limits */
        Limits: {
            /**
             * Format: int64
             * @description Session-wide input and output token budget. Omission uses DEFAULT_MAX_SESSION_TOKENS (100000000 by default); explicit null is invalid.
             */
            max_session_tokens: number;
            /**
             * Run Timeout Seconds
             * @description Agent execution deadline, independent of the periodically renewed sandbox timeout. AgentBox plan limits on uninterrupted sandbox lifetime still apply.
             * @default 3600
             */
            run_timeout_seconds: number;
        };
        /** @description Last reported token consumption; missed reports are not reconstructed from history. Cached input and reasoning output are included in input and output respectively. The breakdown is recorded only since collection began; historical usage is not reconstructed. */
        Usage: {
            /** Format: int64 */
            input_tokens: number;
            /** Format: int64 */
            cached_input_tokens: number;
            /** Format: int64 */
            output_tokens: number;
            /** Format: int64 */
            reasoning_output_tokens: number;
            /** Format: int64 */
            total_tokens: number;
        };
        /** Message */
        Message: {
            /** @description External key supplied for an incoming message; null for agent messages. Opaque identifier, 1–512 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization. */
            external_key: string | null;
            /** @description Opaque integration data for an incoming message; never sent to the agent. Null for messages without metadata and agent messages. */
            metadata: {
                [key: string]: unknown;
            } | null;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /** Delivery Status */
            delivery_status: MessageDelivery_statusAnyOf0 | null;
            error: components["schemas"]["Error"] | null;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Kind */
            kind: MessageKindAnyOf0 | null;
            position: components["schemas"]["Position"] | null;
            /** Registered Sequence */
            registered_sequence: string;
            /**
             * Role
             * @enum {string}
             */
            role: MessageRole;
            /**
             * Run Id
             * Format: uuid
             */
            run_id: string;
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
            /** Text */
            text: string;
        };
        MessageEvent: {
            sort_key: components["schemas"]["HistorySortKey"];
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            data: components["schemas"]["Message"];
            /** Id */
            id: string;
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            type: MessageEventType;
        };
        /** MessageItem */
        MessageItem: {
            sort_key: components["schemas"]["HistorySortKey"];
            message: components["schemas"]["Message"];
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            type: MessageItemType;
        };
        BrokerRequest: {
            id: string;
            /** Format: date-time */
            started_at: string;
            duration_ms: number;
            /** Format: uuid */
            service_id: string;
            /** @description Current service code, null if removed. */
            service_code: string | null;
            method: string;
            /** @description Redacted path and query for display, null when withheld. */
            request_target: string | null;
            phase: string;
            /** @enum {string} */
            outcome: BrokerRequestOutcome;
            http_status: number | null;
        };
        BrokerRequestPage: {
            items: components["schemas"]["BrokerRequest"][];
            next_cursor: string | null;
        };
        /** RunPage */
        RunPage: {
            /** Items */
            items: components["schemas"]["Run"][];
            /** Next Cursor */
            next_cursor: string | null;
        };
        /** SessionPage */
        SessionPage: {
            /** Items */
            items: components["schemas"]["SessionListItem"][];
            /** Next Cursor */
            next_cursor: string | null;
        };
        /** Position */
        Position: {
            /** Item Index */
            item_index: number;
            /** Run Number */
            run_number: number;
        };
        /** Run */
        Run: {
            usage: components["schemas"]["Usage"];
            phase: RunPhaseAnyOf0 | null;
            agent_status: RunAgent_statusAnyOf0 | null;
            agent_error: components["schemas"]["Error"] | null;
            hooks: components["schemas"]["HookResult"][];
            /** @description Sorted names passed by Orpheus at launch of the harness used by this run. Null if unknown, including before attachment. */
            harness_env_names: string[] | null;
            /** @description Sorted names of explicit variables supplied for this run; values are never returned. */
            env_names: string[];
            services: components["schemas"]["ServiceRef"][];
            /** @description Sorted worker variable names explicitly requested for this run. */
            env_from: string[];
            /** @description Input snapshot version supplied when the run was accepted. Opaque identifier, 1–256 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization. */
            input_fingerprint: string | null;
            /** Cancel Requested At */
            cancel_requested_at: string | null;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /** Deadline At */
            deadline_at: string | null;
            error: components["schemas"]["Error"] | null;
            /** Execution Started At */
            execution_started_at: string | null;
            final_message: components["schemas"]["Message"] | null;
            /** Finished At */
            finished_at: string | null;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Number */
            number: number;
            /** Observation */
            observation: RunObservationAnyOf0 | null;
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
            status: components["schemas"]["RunStatus"];
            /**
             * Stop Method
             * @description Cancellation method. Null before a method is recorded or when cancelled before the first dispatch attempt. Forced cancellation may retire an unresponsive sandbox while its process is still running. In that case the sandbox moves from deleting to deleted once AgentBox confirms deletion or absence.
             */
            stop_method: RunStop_methodAnyOf0 | null;
            /** Stop Reason */
            stop_reason: RunStop_reasonAnyOf0 | null;
        };
        RunEvent: {
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            data: components["schemas"]["Run"];
            /** Id */
            id: string;
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            type: RunEventType;
        };
        /** SandboxConfiguration */
        SandboxConfiguration: {
            services: components["schemas"]["ServiceRef"][];
            /**
             * Env From
             * @description Sorted worker variable names explicitly requested for the session.
             */
            env_from: string[];
            /**
             * Env Names
             * @description Sorted names of explicit session env values.
             */
            env_names: string[];
            /** Template */
            template: string;
        };
        SandboxEvent: {
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            data: components["schemas"]["SandboxState"];
            /** Id */
            id: string;
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            type: SandboxEventType;
        };
        /** SandboxInput */
        SandboxInput: {
            /** Env */
            env?: {
                [key: string]: string;
            };
            /** @description Session service codes. The worker resolves them using its current service configuration when preparing the harness or a hook. */
            services?: components["schemas"]["ServiceCodes"];
            /** Env From */
            env_from?: string[];
            /**
             * Template
             * @description Exact active catalog name, including any team slug and tag. Missing or inactive records return 422 unknown_template with detail code template_not_found or template_inactive. An unsupported profile harness returns 422 validation_error with detail code incompatible_harness. Accepted sessions and idempotent replays keep their stored name regardless of subsequent catalog changes.
             */
            template: string;
        };
        /** SandboxState */
        SandboxState: {
            error: components["schemas"]["Error"] | null;
            /** @description AgentBox sandbox ID, if known. Retained for diagnostics after deletion or loss; does not guarantee accessibility. */
            id: string | null;
            /** Last Known State */
            last_known_state: string | null;
            /**
             * State
             * @enum {string}
             */
            state: SandboxStateState;
            /** @description Absolute workspace path resolved during sandbox preparation, if known. */
            workspace: string | null;
        };
        /** CreateRun */
        CreateRun: {
            /** @description Opaque input snapshot version for this run; does not deduplicate requests. Opaque identifier, 1–256 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization. */
            input_fingerprint?: string;
            /** @description Ordered user messages accepted atomically. The last starts the run; earlier messages are injected into the agent context first. */
            messages: components["schemas"]["TextMessage"][];
            /** @description Explicit environment variables available only to this run's before_run and after_run hooks. Override session sources with the same names; never passed to the harness, after_create, or before_remove. */
            env?: {
                [key: string]: string;
            };
            /** @description Services available only to this run's before_run and after_run hooks, as with run env_from. Never passed to the harness, after_create, or before_remove. */
            services?: components["schemas"]["ServiceCodes"];
            /** @description Allowlisted orchestrator environment variable names available only to this run's before_run and after_run hooks. Resolved before each hook; override session sources and are never passed to the harness, after_create, or before_remove. */
            env_from?: string[];
        };
        /** SendMessage */
        SendMessage: {
            /** @description Ordered user messages accepted atomically for the active run. */
            messages: components["schemas"]["TextMessage"][];
        };
        SessionFields: {
            /** @description Immutable policy allowing subsequent runs. False means the sandbox is deleted after the first run terminates; session history remains available. */
            allow_multiple_runs: boolean;
            /**
             * Format: date-time
             * @description Creation time of the latest run, not the last activity time.
             */
            last_run_created_at: string;
            usage: components["schemas"]["Usage"];
            phase: SessionFieldsPhaseAnyOf0 | null;
            /** @description Logical integration or workflow name. Opaque identifier, 1–128 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization. */
            namespace: string | null;
            /** @description Source-qualified external object key; not unique across sessions. Opaque identifier, 1–512 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization. */
            external_key: string | null;
            /** Active Run Id */
            active_run_id: string | null;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            error: components["schemas"]["Error"] | null;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /**
             * Last Run Id
             * Format: uuid
             */
            last_run_id: string;
            sandbox: components["schemas"]["SandboxState"];
            status: components["schemas"]["RunStatus"];
        };
        Session: components["schemas"]["SessionFields"] & {
            configuration: components["schemas"]["Configuration"];
            final_message: components["schemas"]["Message"] | null;
        };
        SessionListItem: components["schemas"]["SessionFields"] & {
            configuration: components["schemas"]["SessionListConfiguration"];
            /** @description Omitted only when excluded. Null when the latest run has no final message. */
            final_message?: components["schemas"]["Message"] | null;
        };
        SessionListConfiguration: {
            agent: {
                profile: string;
                model: string;
                opencode?: components["schemas"]["OpenCodeProfile"];
                instructions?: string;
            };
            sandbox: components["schemas"]["SandboxConfiguration"];
            limits: components["schemas"]["Limits"];
            hooks?: components["schemas"]["HooksConfiguration"];
        };
        /** @enum {string} */
        SessionExclude: SessionExclude;
        /** TextMessage */
        TextMessage: {
            /** @description External message or event key; not unique and not sent to the harness. Opaque identifier, 1–512 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization. */
            external_key?: string;
            /** Text */
            text: string;
            /** @description Opaque integration data retained with the message, never sent to the agent. If present, must be a JSON object. */
            metadata?: {
                [key: string]: unknown;
            };
        };
        /** TextResult */
        TextResult: {
            /** Exit Code */
            exit_code?: number | null;
            /** Original Bytes */
            original_bytes: number | null;
            /** Text */
            text: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            type: TextResultType;
        };
        /** ToolCall */
        ToolCall: {
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Input */
            input: unknown;
            /** Name */
            name: string;
            /**
             * Output Completeness
             * @enum {string}
             */
            output_completeness: ToolCallOutput_completeness;
            position: components["schemas"]["Position"] | null;
            /** Registered Sequence */
            registered_sequence: string;
            /** Result */
            result: components["schemas"]["ToolResult"] | null;
            /**
             * Run Id
             * Format: uuid
             */
            run_id: string;
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
            /**
             * Status
             * @enum {string}
             */
            status: ToolCallStatus;
            /** Truncation Reason */
            truncation_reason: ToolCallTruncation_reasonAnyOf0 | null;
        };
        ToolResult: components["schemas"]["TextResult"] | components["schemas"]["JSONResult"] | components["schemas"]["TruncatedResult"];
        ToolCallEvent: {
            sort_key: components["schemas"]["HistorySortKey"];
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            data: components["schemas"]["ToolCall"];
            /** Id */
            id: string;
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            type: ToolCallEventType;
        };
        /** ToolItem */
        ToolItem: {
            sort_key: components["schemas"]["HistorySortKey"];
            tool_call: components["schemas"]["ToolCall"];
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            type: ToolItemType;
        };
        /** TruncatedResult */
        TruncatedResult: {
            /** Exit Code */
            exit_code?: number | null;
            /** Head */
            head: string;
            /** Original Bytes */
            original_bytes: number | null;
            /**
             * Source Type
             * @default text
             * @enum {string}
             */
            source_type: TruncatedResultSource_type;
            /** Tail */
            tail: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            type: TruncatedResultType;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
};
export type OpenCodeProfile = components['schemas']['OpenCodeProfile'];
export type CodexProfile = components['schemas']['CodexProfile'];
export type Profile = components['schemas']['Profile'];
export type Profiles = components['schemas']['Profiles'];
export type CreateProfile = components['schemas']['CreateProfile'];
export type UpdateProfile = components['schemas']['UpdateProfile'];
export type LlmAccount = components['schemas']['LLMAccount'];
export type LlmAccountDetails = components['schemas']['LLMAccountDetails'];
export type LlmAccounts = components['schemas']['LLMAccounts'];
export type AuthFile = components['schemas']['AuthFile'];
export type CreateLlmAccount = components['schemas']['CreateLLMAccount'];
export type UpdateLlmAccount = components['schemas']['UpdateLLMAccount'];
export type ReplaceApiKey = components['schemas']['ReplaceAPIKey'];
export type CredentialStores = components['schemas']['CredentialStores'];
export type Template = components['schemas']['Template'];
export type Templates = components['schemas']['Templates'];
export type CreateTemplate = components['schemas']['CreateTemplate'];
export type UpdateTemplate = components['schemas']['UpdateTemplate'];
export type ServiceCodes = components['schemas']['ServiceCodes'];
export type ServiceRef = components['schemas']['ServiceRef'];
export type ServiceBroker = components['schemas']['ServiceBroker'];
export type Service = components['schemas']['Service'];
export type ServiceDetails = components['schemas']['ServiceDetails'];
export type CreateService = components['schemas']['CreateService'];
export type UpdateService = components['schemas']['UpdateService'];
export type Services = components['schemas']['Services'];
export type AccountLimitWindow = components['schemas']['AccountLimitWindow'];
export type AccountLimitBucket = components['schemas']['AccountLimitBucket'];
export type AccountLimitItem = components['schemas']['AccountLimitItem'];
export type AccountLimits = components['schemas']['AccountLimits'];
export type StatusCounts = components['schemas']['StatusCounts'];
export type AggregateUsage = components['schemas']['AggregateUsage'];
export type AnalyticsBucket = components['schemas']['AnalyticsBucket'];
export type AnalyticsOverview = components['schemas']['AnalyticsOverview'];
export type AnalyticsNamespace = components['schemas']['AnalyticsNamespace'];
export type BrowserAuthSession = components['schemas']['BrowserAuthSession'];
export type Accepted = components['schemas']['Accepted'];
export type AgentConfiguration = components['schemas']['AgentConfiguration'];
export type AgentInput = components['schemas']['AgentInput'];
export type Cancelled = components['schemas']['Cancelled'];
export type Configuration = components['schemas']['Configuration'];
export type ConfigurationInput = components['schemas']['ConfigurationInput'];
export type CreateSession = components['schemas']['CreateSession'];
export type Error = components['schemas']['Error'];
export type ErrorDetail = components['schemas']['ErrorDetail'];
export type ErrorResponse = components['schemas']['ErrorResponse'];
export type HistorySortKey = components['schemas']['HistorySortKey'];
export type Compaction = components['schemas']['Compaction'];
export type CompactionEvent = components['schemas']['CompactionEvent'];
export type CompactionItem = components['schemas']['CompactionItem'];
export type Event = components['schemas']['Event'];
export type EventPage = components['schemas']['EventPage'];
export type HooksConfiguration = components['schemas']['HooksConfiguration'];
export type HooksInput = components['schemas']['HooksInput'];
export type HookResult = components['schemas']['HookResult'];
export type HistoryPage = components['schemas']['HistoryPage'];
export type JsonResult = components['schemas']['JSONResult'];
export type LimitsInput = components['schemas']['LimitsInput'];
export type Limits = components['schemas']['Limits'];
export type Usage = components['schemas']['Usage'];
export type Message = components['schemas']['Message'];
export type MessageEvent = components['schemas']['MessageEvent'];
export type MessageItem = components['schemas']['MessageItem'];
export type BrokerRequest = components['schemas']['BrokerRequest'];
export type BrokerRequestPage = components['schemas']['BrokerRequestPage'];
export type RunPage = components['schemas']['RunPage'];
export type SessionPage = components['schemas']['SessionPage'];
export type Position = components['schemas']['Position'];
export type Run = components['schemas']['Run'];
export type RunEvent = components['schemas']['RunEvent'];
export type SandboxConfiguration = components['schemas']['SandboxConfiguration'];
export type SandboxEvent = components['schemas']['SandboxEvent'];
export type SandboxInput = components['schemas']['SandboxInput'];
export type SandboxState = components['schemas']['SandboxState'];
export type CreateRun = components['schemas']['CreateRun'];
export type SendMessage = components['schemas']['SendMessage'];
export type SessionFields = components['schemas']['SessionFields'];
export type Session = components['schemas']['Session'];
export type SessionListItem = components['schemas']['SessionListItem'];
export type SessionListConfiguration = components['schemas']['SessionListConfiguration'];
export type TextMessage = components['schemas']['TextMessage'];
export type TextResult = components['schemas']['TextResult'];
export type ToolCall = components['schemas']['ToolCall'];
export type ToolResult = components['schemas']['ToolResult'];
export type ToolCallEvent = components['schemas']['ToolCallEvent'];
export type ToolItem = components['schemas']['ToolItem'];
export type TruncatedResult = components['schemas']['TruncatedResult'];
export type $defs = Record<string, never>;
export interface operations {
    get_profiles: {
        parameters: {
            query?: {
                active?: boolean;
                /** @description Exact case-sensitive name. Incompatible with name_contains. */
                name?: string;
                /** @description Literal case-insensitive substring. Incompatible with name. */
                name_contains?: string;
                limit?: number;
                cursor?: string;
                /** @description Profile and account activity combined. */
                available?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description List profiles */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Profiles"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    create_profile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProfile"];
            };
        };
        responses: {
            /** @description Create profile */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Profile"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_profile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Read profile */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Profile"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    delete_profile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Delete profile */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    update_profile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProfile"];
            };
        };
        responses: {
            /** @description Update profile */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Profile"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_llm_accounts: {
        parameters: {
            query?: {
                active?: boolean;
                /** @description Exact case-sensitive name. Incompatible with name_contains. */
                name?: string;
                /** @description Literal case-insensitive substring. Incompatible with name. */
                name_contains?: string;
                limit?: number;
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description List llm-accounts */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LLMAccounts"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    create_llm_account: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateLLMAccount"];
            };
        };
        responses: {
            /** @description Create llm account */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LLMAccountDetails"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_llm_account: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Read llm account */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LLMAccountDetails"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    delete_llm_account: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Delete llm account */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    update_llm_account: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateLLMAccount"];
            };
        };
        responses: {
            /** @description Update llm account */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LLMAccountDetails"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_credential_stores: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description List configured credential store names */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CredentialStores"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    replace_api_key: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReplaceAPIKey"];
            };
        };
        responses: {
            /** @description Replace an account API key */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_auth_file: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Read the account authorization file */
            200: {
                headers: {
                    ETag: string;
                    "Cache-Control": "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AuthFile"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    replace_auth_file: {
        parameters: {
            query?: never;
            header: {
                "If-Match": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AuthFile"];
            };
        };
        responses: {
            /** @description Conditionally replace the account authorization file */
            204: {
                headers: {
                    ETag: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_templates: {
        parameters: {
            query?: {
                /** @description Only templates that support this harness. */
                harness?: PathsApiV1TemplatesGetParametersQueryHarness;
                active?: boolean;
                /** @description Exact case-sensitive reference. Incompatible with name_contains. */
                name?: string;
                /** @description Literal case-insensitive substring of the reference. Incompatible with name. */
                name_contains?: string;
                limit?: number;
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page; cursor fields are null at the respective boundaries. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Templates"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden browser origin (403), missing record (404), duplicate (409), or unavailable provider/storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    create_template: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateTemplate"];
            };
        };
        responses: {
            /** @description Registered template */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Template"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden browser origin (403), missing record (404), duplicate (409), or unavailable provider/storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_template: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Registered template, including inactive records */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Template"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden browser origin (403), missing record (404), duplicate (409), or unavailable provider/storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    delete_template: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid input (422), unauthorized (401), forbidden browser origin (403), missing record (404), duplicate (409), or unavailable provider/storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    update_template: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateTemplate"];
            };
        };
        responses: {
            /** @description Updated template */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Template"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden browser origin (403), missing record (404), duplicate (409), or unavailable provider/storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_services: {
        parameters: {
            query?: {
                /** @description Match any of these exact codes. Repeat the parameter for multiple codes. Incompatible with search. */
                code?: string[];
                /** @description Literal substring of code, name or description using simple Unicode case folding. Straße matches STRAẞE but not STRASSE. Include at least one non-whitespace character. Non-ASCII search requires UTF-8 database and client encodings. Incompatible with code. */
                search?: string;
                limit?: number;
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page with null cursors at the respective boundaries. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Services"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Invalid query parameters or cursor */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Authentication or service catalog storage temporarily unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    create_service: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateService"];
            };
        };
        responses: {
            /** @description Registered service */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetails"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden browser origin (403), missing record (404), duplicate (409), or unavailable provider/storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_service: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Registered service */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetails"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden browser origin (403), missing record (404), duplicate (409), or unavailable provider/storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    delete_service: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid input (422), unauthorized (401), forbidden browser origin (403), missing record (404), duplicate (409), or unavailable provider/storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    update_service: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateService"];
            };
        };
        responses: {
            /** @description Updated service */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ServiceDetails"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden browser origin (403), missing record (404), duplicate (409), or unavailable provider/storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_account_limits: {
        parameters: {
            query?: {
                /** @description Comma-separated account UUIDs. Omit to read all accounts with supported quota sources. */
                account_ids?: string[];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Account limits snapshot */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccountLimits"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Account limits unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Invalid input (422), unauthorized (401), forbidden origin (403), missing record (404), conflict (409), or unavailable storage (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_analytics_overview: {
        parameters: {
            query?: {
                /** @description Server-relative sliding window. Defaults to 24h; cannot be combined with from/to. The 3m, 6m and 1y windows subtract calendar months in UTC and require daily buckets. */
                window?: PathsApiV1AnalyticsOverviewGetParametersQueryWindow;
                /** @description Inclusive RFC 3339 timestamp with offset; requires to. */
                from?: string;
                /** @description Exclusive RFC 3339 timestamp with offset; requires from and cannot be later than as_of. Range at most 31 days. */
                to?: string;
                /** @description Local calendar hour or day; at most 800 buckets. Defaults to day for 3m, 6m and 1y, and to hour otherwise. */
                bucket?: PathsApiV1AnalyticsOverviewGetParametersQueryBucket;
                /** @description IANA timezone for bucket boundaries; timestamps in the response are UTC. */
                timezone?: string;
                /** @description Exact namespace match; omission includes every namespace and null. */
                namespace?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Analytics snapshot */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnalyticsOverview"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Invalid query */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Analytics unavailable or overflow */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    auth_session: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Read browser authentication state */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BrowserAuthSession"];
                };
            };
            /** @description Storage unavailable (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    browser_login: {
        parameters: {
            query?: {
                next?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Start SP-initiated SAML login */
            302: {
                headers: {
                    /** @description SAML IdP URL. */
                    Location?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid return path (400), authentication disabled (404), request validation failed (422), or authentication/storage unavailable (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    browser_callback: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Consume a signed SAML HTTP-POST response */
            303: {
                headers: {
                    /** @description Validated local return path. */
                    Location?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid login state (400), invalid SAML response (401), authentication disabled (404), oversized form (413), or authentication/storage unavailable (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    browser_logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Revoke the local browser session */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid origin or CSRF header (403), or storage unavailable (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    saml_metadata: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Read service provider metadata */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/samlmetadata+xml": string;
                };
            };
            /** @description Authentication disabled (404), or metadata unavailable (503). */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    list_all_runs: {
        parameters: {
            query?: {
                namespace?: string;
                external_key?: string;
                input_fingerprint?: string;
                status?: components["schemas"]["RunStatus"];
                order?: PathsApiV1RunsGetParametersQueryOrder;
                limit?: number;
                cursor?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RunPage"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    list_sessions: {
        parameters: {
            query?: {
                /** @description Comma-separated fields to omit from each item. Omit the parameter for full sessions. Exclusions do not affect filtering, sort order or cursors. */
                exclude?: components["schemas"]["SessionExclude"][];
                /** @description Whether the latest run is unfinished; combined with status using AND. */
                activity?: PathsApiV1SessionsGetParametersQueryActivity;
                /** @description Timestamp used for order and cursor position. */
                sort?: PathsApiV1SessionsGetParametersQuerySort;
                /** @description Inclusive lower bound for the latest run creation time; requires last_run_created_to. */
                last_run_created_from?: string;
                /** @description Exclusive upper bound for the latest run creation time; requires last_run_created_from. Range at most 31 days. */
                last_run_created_to?: string;
                namespace?: string;
                /** @description Literal case-insensitive substring, combined with namespace using AND. 1–128 UTF-8 bytes, no NUL or whitespace-only value. */
                namespace_contains?: string;
                /** @description Exact case-sensitive match on the stored session profile name. */
                profile?: string;
                /** @description Exact case-sensitive match on the stored session model. */
                model?: string;
                /** @description Literal case-insensitive substring of the stored session model, combined with model using AND. */
                model_contains?: string;
                external_key?: string;
                status?: components["schemas"]["RunStatus"];
                order?: PathsApiV1SessionsGetParametersQueryOrder;
                limit?: number;
                cursor?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionPage"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    create_session: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSession"];
            };
        };
        responses: {
            /** @description Successful Response */
            202: {
                headers: {
                    /** @description URL of the accepted run. */
                    Location: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Accepted"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Browser sessions allow reading only (read_only_access). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_session: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                sid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Session"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_events: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
            };
            header?: never;
            path: {
                sid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventPage"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    stream_events: {
        parameters: {
            query?: {
                after?: string;
            };
            header?: {
                "last-event-id"?: string | null;
            };
            path: {
                sid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/event-stream": string;
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_history: {
        parameters: {
            query?: {
                message_external_key?: string;
                limit?: number;
                cursor?: string | null;
                run_id?: string | null;
            };
            header?: never;
            path: {
                sid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HistoryPage"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    list_runs: {
        parameters: {
            query?: {
                input_fingerprint?: string;
                status?: components["schemas"]["RunStatus"];
                order?: PathsApiV1SessionsSidRunsGetParametersQueryOrder;
                limit?: number;
                cursor?: string | null;
            };
            header?: never;
            path: {
                sid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RunPage"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    create_run: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string | null;
            };
            path: {
                sid: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRun"];
            };
        };
        responses: {
            /** @description Successful Response */
            202: {
                headers: {
                    /** @description URL of the accepted run. */
                    Location: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Accepted"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Browser sessions allow reading only (read_only_access). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    get_run: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                sid: string;
                rid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Run"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    list_broker_requests: {
        parameters: {
            query?: {
                limit?: number;
                /** @description Order by request ID. Keep the order and filters unchanged when passing a cursor. */
                order?: PathsApiV1SessionsSidRunsRidBrokerRequestsGetParametersQueryOrder;
                cursor?: string;
                service_id?: string;
                errors_only?: boolean;
            };
            header?: never;
            path: {
                sid: string;
                rid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BrokerRequestPage"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    cancel_run: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                sid: string;
                rid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Cancelled"];
                };
            };
            /** @description Successful Response */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Cancelled"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Browser sessions allow reading only (read_only_access). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    send_message: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string | null;
            };
            path: {
                sid: string;
                rid: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendMessage"];
            };
        };
        responses: {
            /** @description Successful Response */
            202: {
                headers: {
                    /** @description URL of the accepted run. */
                    Location: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Accepted"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unauthorized */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Browser sessions allow reading only (read_only_access). */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not Found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Content Too Large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unsupported Media Type */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Unprocessable Content */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
}
export enum PathsApiV1TemplatesGetParametersQueryHarness {
    codex = "codex",
    opencode = "opencode"
}
export enum PathsApiV1AnalyticsOverviewGetParametersQueryWindow {
    Value24h = "24h",
    Value7d = "7d",
    Value30d = "30d",
    Value3m = "3m",
    Value6m = "6m",
    Value1y = "1y"
}
export enum PathsApiV1AnalyticsOverviewGetParametersQueryBucket {
    hour = "hour",
    day = "day"
}
export enum PathsApiV1RunsGetParametersQueryOrder {
    asc = "asc",
    desc = "desc"
}
export enum PathsApiV1SessionsGetParametersQueryActivity {
    all = "all",
    active = "active",
    inactive = "inactive"
}
export enum PathsApiV1SessionsGetParametersQuerySort {
    created_at = "created_at",
    last_run_created_at = "last_run_created_at"
}
export enum PathsApiV1SessionsGetParametersQueryOrder {
    asc = "asc",
    desc = "desc"
}
export enum PathsApiV1SessionsSidRunsGetParametersQueryOrder {
    asc = "asc",
    desc = "desc"
}
export enum PathsApiV1SessionsSidRunsRidBrokerRequestsGetParametersQueryOrder {
    asc = "asc",
    desc = "desc"
}
export enum CodexProfileEffort {
    none = "none",
    minimal = "minimal",
    low = "low",
    medium = "medium",
    high = "high",
    xhigh = "xhigh",
    max = "max",
    ultra = "ultra"
}
export enum CodexProfileSummary {
    auto = "auto",
    concise = "concise",
    detailed = "detailed",
    none = "none"
}
export enum CodexProfilePersonality {
    none = "none",
    friendly = "friendly",
    pragmatic = "pragmatic"
}
export enum ProfileHarness {
    codex = "codex",
    opencode = "opencode"
}
export enum LLMAccountHarness {
    codex = "codex",
    opencode = "opencode"
}
export enum LLMAccountAuth_mode {
    account = "account",
    api_key = "api_key"
}
export enum LLMAccountDetailsHarness {
    codex = "codex",
    opencode = "opencode"
}
export enum LLMAccountDetailsAuth_mode {
    account = "account",
    api_key = "api_key"
}
export enum CreateLLMAccountHarness {
    codex = "codex",
    opencode = "opencode"
}
export enum CreateLLMAccountAuth_mode {
    account = "account",
    api_key = "api_key"
}
export enum TemplateHarnesses {
    codex = "codex",
    opencode = "opencode"
}
export enum ServiceBrokerAuth {
    bearer = "bearer",
    basic = "basic",
    header = "header"
}
export enum ServiceDelivery {
    direct = "direct",
    broker = "broker"
}
export enum ServiceDetailsDelivery {
    direct = "direct",
    broker = "broker"
}
export enum ServiceDetailsEnvironmentOneOf1From {
    endpoint = "endpoint",
    endpoint_host = "endpoint.host"
}
export enum CreateServiceDelivery {
    direct = "direct",
    broker = "broker"
}
export enum CreateServiceEnvironmentOneOf1From {
    endpoint = "endpoint",
    endpoint_host = "endpoint.host"
}
export enum UpdateServiceDelivery {
    direct = "direct",
    broker = "broker"
}
export enum UpdateServiceEnvironmentOneOf1From {
    endpoint = "endpoint",
    endpoint_host = "endpoint.host"
}
export enum AccountLimitItemState {
    unknown = "unknown",
    unavailable = "unavailable",
    stale = "stale",
    fresh = "fresh"
}
export enum AccountLimitItemError_codeAnyOf0 {
    AccountLimitItemErrorCodeUnsupported = "unsupported",
    AccountLimitItemErrorCodeTemporarilyUnavailable = "temporarily_unavailable",
    AccountLimitItemErrorCodeInvalidResponse = "invalid_response",
    AccountLimitItemErrorCodeNoData = "no_data",
    AccountLimitItemErrorCodeAuthenticationUnavailable = "authentication_unavailable"
}
export enum AnalyticsOverviewBucket {
    hour = "hour",
    day = "day"
}
export enum BrowserAuthSessionMode {
    api_only = "api_only",
    saml = "saml",
    anonymous = "anonymous"
}
export enum RunStatus {
    accepted = "accepted",
    starting = "starting",
    running = "running",
    cancelling = "cancelling",
    finalizing = "finalizing",
    completed = "completed",
    failed = "failed",
    cancelled = "cancelled"
}
export enum ErrorPhaseAnyOf0 {
    preparation = "preparation",
    execution = "execution",
    finalization = "finalization",
    recovery = "recovery"
}
export enum ErrorDetailCode {
    required = "required",
    invalid_type = "invalid_type",
    invalid_value = "invalid_value",
    unknown_field = "unknown_field",
    template_not_found = "template_not_found",
    template_inactive = "template_inactive",
    incompatible_harness = "incompatible_harness",
    template_forbidden = "template_forbidden",
    tag_not_found = "tag_not_found",
    profile_not_found = "profile_not_found",
    profile_inactive = "profile_inactive",
    account_inactive = "account_inactive"
}
export enum CompactionEventType {
    compaction_updated = "compaction.updated"
}
export enum CompactionItemType {
    compaction = "compaction"
}
export enum HookResultName {
    after_create = "after_create",
    before_run = "before_run",
    after_run = "after_run",
    before_remove = "before_remove"
}
export enum HookResultStatus {
    pending = "pending",
    running = "running",
    completed = "completed",
    failed = "failed",
    cancelled = "cancelled",
    skipped = "skipped"
}
export enum HookResultOutput_completeness {
    complete = "complete",
    truncated = "truncated",
    unavailable = "unavailable",
    unknown = "unknown"
}
export enum HookResultTruncation_reasonAnyOf0 {
    orpheus_limit = "orpheus_limit"
}
export enum JSONResultType {
    json = "json"
}
export enum MessageDelivery_statusAnyOf0 {
    pending = "pending",
    sending = "sending",
    delivered = "delivered",
    uncertain = "uncertain",
    rejected = "rejected"
}
export enum MessageKindAnyOf0 {
    progress = "progress",
    answer = "answer"
}
export enum MessageRole {
    user = "user",
    assistant = "assistant"
}
export enum MessageEventType {
    message_updated = "message.updated"
}
export enum MessageItemType {
    message = "message"
}
export enum BrokerRequestOutcome {
    upstream = "upstream",
    denied = "denied",
    unavailable = "unavailable",
    transport_error = "transport_error",
    timeout = "timeout",
    client_disconnected = "client_disconnected"
}
export enum RunPhaseAnyOf0 {
    preparation = "preparation",
    after_create = "after_create",
    before_run = "before_run",
    agent = "agent",
    after_run = "after_run"
}
export enum RunAgent_statusAnyOf0 {
    completed = "completed",
    failed = "failed",
    cancelled = "cancelled"
}
export enum RunObservationAnyOf0 {
    attached = "attached",
    reconnecting = "reconnecting",
    uncertain = "uncertain"
}
export enum RunStop_methodAnyOf0 {
    graceful = "graceful",
    forced = "forced"
}
export enum RunStop_reasonAnyOf0 {
    user_request = "user_request",
    run_timeout = "run_timeout",
    token_limit = "token_limit"
}
export enum RunEventType {
    run_updated = "run.updated"
}
export enum SandboxEventType {
    sandbox_updated = "sandbox.updated"
}
export enum SandboxStateState {
    not_created = "not_created",
    provisioning = "provisioning",
    ready = "ready",
    pausing = "pausing",
    paused = "paused",
    resuming = "resuming",
    deleting = "deleting",
    deleted = "deleted",
    unavailable = "unavailable"
}
export enum SessionFieldsPhaseAnyOf0 {
    preparation = "preparation",
    after_create = "after_create",
    before_run = "before_run",
    agent = "agent",
    after_run = "after_run"
}
export enum SessionExclude {
    configuration_agent_instructions = "configuration.agent.instructions",
    configuration_hooks = "configuration.hooks",
    final_message = "final_message"
}
export enum TextResultType {
    text = "text"
}
export enum ToolCallOutput_completeness {
    complete = "complete",
    truncated = "truncated",
    unavailable = "unavailable",
    unknown = "unknown"
}
export enum ToolCallStatus {
    running = "running",
    completed = "completed",
    failed = "failed",
    cancelled = "cancelled",
    unknown = "unknown"
}
export enum ToolCallTruncation_reasonAnyOf0 {
    orpheus_limit = "orpheus_limit",
    harness_limit = "harness_limit"
}
export enum ToolCallEventType {
    tool_call_updated = "tool_call.updated"
}
export enum ToolItemType {
    tool_call = "tool_call"
}
export enum TruncatedResultSource_type {
    text = "text",
    json = "json"
}
export enum TruncatedResultType {
    truncated_text = "truncated_text"
}
