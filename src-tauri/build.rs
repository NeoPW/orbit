fn main() {
    // The `reminders` plugin lives in the app (Rust in src/reminders.rs, Kotlin in the Android module);
    // its commands get ACL permissions here. It is only registered on Android.
    tauri_build::try_build(
        tauri_build::Attributes::new().plugin(
            "reminders",
            tauri_build::InlinedPlugin::new()
                .commands(&[
                    "schedule",
                    "show_ongoing",
                    "clear_ongoing",
                    "keep_screen_on",
                    "minimize",
                    "vibrate",
                    "show_workout",
                    "clear_workout",
                    "take_workout_actions",
                    // Event listeners (the workout actions); Tauri forwards these to the Kotlin plugin.
                    "register_listener",
                    "remove_listener",
                    "take_launch_route",
                    "permission_state",
                    "request_permission",
                ])
                .default_permission(tauri_build::DefaultPermissionRule::AllowAllCommands),
        ),
    )
    .expect("failed to run tauri-build");
}
