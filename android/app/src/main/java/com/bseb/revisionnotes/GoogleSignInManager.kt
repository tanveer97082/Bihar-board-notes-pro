package com.bseb.revisionnotes

import android.content.Context
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialException
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import kotlin.coroutines.cancellation.CancellationException

/**
 * Native Google Sign-In for the Personal Cloud Vault identity, synced with the
 * web view Firebase login (same Firebase project + web OAuth client from
 * firebase-applet-config.json, injected as BuildConfig fields at build time).
 *
 * Flow: Credential Manager picks a Google account and returns a Google ID token
 * for the web OAuth client -> the ID token is exchanged with Firebase Identity
 * Toolkit (accounts:signInWithIdp) for a Firebase session (id/refresh tokens).
 * This intentionally avoids the Firebase Android SDK + google-services.json so
 * the build never depends on a config file that is not committed to the repo.
 *
 * Students may also continue with the existing zero-login device identity;
 * Google sign-in is an optional linked account on top of it.
 */
object GoogleSignInManager {

    private const val TAG = "GoogleSignIn"

    data class GoogleUser(
        val uid: String,
        val email: String,
        val displayName: String,
        val photoUrl: String
    )

    fun isConfigured(): Boolean =
        BuildConfig.GOOGLE_OAUTH_CLIENT_ID.isNotBlank() && BuildConfig.FIREBASE_API_KEY.isNotBlank()

    fun currentUser(context: Context): GoogleUser? {
        val prefs = AppPreferences.prefs(context)
        val uid = prefs.getString(AppPreferences.KEY_GOOGLE_UID, "").orEmpty().trim()
        if (uid.isBlank()) return null
        return GoogleUser(
            uid = uid,
            email = prefs.getString(AppPreferences.KEY_GOOGLE_EMAIL, "").orEmpty(),
            displayName = prefs.getString(AppPreferences.KEY_GOOGLE_DISPLAY_NAME, "").orEmpty(),
            photoUrl = prefs.getString(AppPreferences.KEY_GOOGLE_PHOTO_URL, "").orEmpty()
        )
    }

    fun authStateJson(context: Context): String {
        val user = currentUser(context)
        return JSONObject().apply {
            put("configured", isConfigured())
            put("signedIn", user != null)
            put("isAdmin", isAdmin(context))
            put("role", if (isAdmin(context)) "admin" else "student")
            if (user != null) {
                put("uid", user.uid)
                put("email", user.email)
                put("displayName", user.displayName)
                put("photoUrl", user.photoUrl)
            }
        }.toString()
    }

    private val FALLBACK_ADMIN_EMAILS = listOf(
        "tanveeralam.lab@gmail.com",
        "tanveer25022@gmail.com",
        "admin.abhyasos@gmail.com"
    )

    fun adminEmails(): List<String> {
        val raw = BuildConfig.ADMIN_EMAILS.trim()
        val parsed = if (raw.isBlank()) {
            FALLBACK_ADMIN_EMAILS
        } else {
            raw.split(',', ' ', '\n', ';')
                .map { it.trim().lowercase() }
                .filter { it.isNotBlank() }
        }
        return parsed.ifEmpty { FALLBACK_ADMIN_EMAILS }
    }

    fun isAdmin(context: Context): Boolean {
        val email = currentUser(context)?.email?.trim()?.lowercase().orEmpty()
        return email.isNotBlank() && adminEmails().contains(email)
    }

    suspend fun signInWithEmailPassword(
        context: Context,
        email: String,
        password: String
    ): Result<GoogleUser> = emailPasswordAuth(context, signUp = false, email, password)

    suspend fun signUpWithEmailPassword(
        context: Context,
        email: String,
        password: String
    ): Result<GoogleUser> = emailPasswordAuth(context, signUp = true, email, password)

    private suspend fun emailPasswordAuth(
        context: Context,
        signUp: Boolean,
        email: String,
        password: String
    ): Result<GoogleUser> {
        val cleanEmail = email.trim().lowercase()
        if (!cleanEmail.contains("@") || !cleanEmail.contains(".")) {
            return Result.failure(IllegalStateException("Please enter a valid email address."))
        }
        if (signUp && password.length < 6) {
            return Result.failure(
                IllegalStateException("Password is too weak — use at least 6 characters.")
            )
        }
        if (!isConfigured()) {
            return Result.failure(
                IllegalStateException("Email sign-in is not configured in this build.")
            )
        }
        return try {
            val user = withContext(Dispatchers.IO) {
                val endpoint = if (signUp) {
                    "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${BuildConfig.FIREBASE_API_KEY}"
                } else {
                    "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${BuildConfig.FIREBASE_API_KEY}"
                }
                val body = JSONObject().apply {
                    put("email", cleanEmail)
                    put("password", password)
                    put("returnSecureToken", true)
                }.toString()
                val json = postJson(endpoint, body)
                val uid = json.optString("localId").trim()
                if (uid.isBlank()) {
                    throw IllegalStateException(errorMessage(json, "Email sign-in returned no user id."))
                }
                saveTokens(context, json)
                val existingName = AppPreferences.prefs(context)
                    .getString(AppPreferences.KEY_GOOGLE_DISPLAY_NAME, "").orEmpty()
                val resolvedName = json.optString("displayName").trim().ifBlank { existingName }
                val resolvedEmail = json.optString("email").trim().ifBlank { cleanEmail }
                AppPreferences.prefs(context).edit()
                    .putString(AppPreferences.KEY_GOOGLE_UID, uid)
                    .putString(AppPreferences.KEY_GOOGLE_EMAIL, resolvedEmail)
                    .putString(AppPreferences.KEY_GOOGLE_DISPLAY_NAME, resolvedName)
                    .putString(AppPreferences.KEY_GOOGLE_PHOTO_URL, "")
                    .apply()
                GoogleUser(uid, resolvedEmail, resolvedName, "")
            }
            Result.success(user)
        } catch (ex: CancellationException) {
            throw ex
        } catch (ex: Exception) {
            Log.e(TAG, if (signUp) "Email sign-up failed" else "Email sign-in failed", ex)
            Result.failure(IllegalStateException(friendlyAuthError(ex)))
        }
    }

    private fun friendlyAuthError(ex: Throwable): String {
        val msg = (ex.message ?: "").uppercase()
        return when {
            msg.contains("OPERATION_NOT_ALLOWED") ->
                "Email login is not enabled yet. Enable Email/Password provider in Firebase Authentication."
            msg.contains("EMAIL_EXISTS") ->
                "This email is already registered. Please sign in instead."
            msg.contains("WEAK_PASSWORD") || msg.contains("PASSWORD_SHOULD_BE_AT_LEAST") ->
                "Password is too weak — use at least 6 characters."
            msg.contains("INVALID_LOGIN_CREDENTIALS") ||
                msg.contains("INVALID_PASSWORD") ||
                msg.contains("EMAIL_NOT_FOUND") ->
                "Incorrect email or password."
            msg.contains("USER_DISABLED") -> "This account has been disabled."
            msg.contains("TOO_MANY_ATTEMPTS") ->
                "Too many attempts. Please try again later."
            msg.contains("INVALID_EMAIL") -> "Please enter a valid email address."
            else -> ex.message ?: "Authentication failed. Please try again."
        }
    }

    suspend fun signIn(activity: ComponentActivity): Result<GoogleUser> {
        if (!isConfigured()) {
            return Result.failure(
                IllegalStateException("Google sign-in is not configured in this build.")
            )
        }
        val googleIdToken = try {
            val option = GetGoogleIdOption.Builder()
                .setFilterByAuthorizedAccounts(false)
                .setServerClientId(BuildConfig.GOOGLE_OAUTH_CLIENT_ID)
                .build()
            val request = GetCredentialRequest.Builder()
                .addCredentialOption(option)
                .build()
            val result = CredentialManager.create(activity).getCredential(activity, request)
            GoogleIdTokenCredential.createFrom(result.credential.data).idToken
        } catch (ex: CancellationException) {
            throw ex
        } catch (ex: GetCredentialException) {
            Log.e(TAG, "Google credential request failed", ex)
            return Result.failure(ex)
        } catch (ex: Exception) {
            Log.e(TAG, "Google sign-in failed", ex)
            return Result.failure(ex)
        }

        return try {
            val user = withContext(Dispatchers.IO) { exchangeGoogleIdToken(activity, googleIdToken) }
            Result.success(user)
        } catch (ex: CancellationException) {
            throw ex
        } catch (ex: Exception) {
            Log.e(TAG, "Firebase token exchange failed", ex)
            Result.failure(ex)
        }
    }

    suspend fun signOut(context: Context) {
        try {
            CredentialManager.create(context).clearCredentialState(ClearCredentialStateRequest())
        } catch (ex: CancellationException) {
            throw ex
        } catch (_: Exception) {
            // Clearing Play-services credential state is best-effort; local session
            // cleanup below is the source of truth for the signed-out UI state.
        }
        AppPreferences.prefs(context).edit()
            .remove(AppPreferences.KEY_GOOGLE_UID)
            .remove(AppPreferences.KEY_GOOGLE_EMAIL)
            .remove(AppPreferences.KEY_GOOGLE_DISPLAY_NAME)
            .remove(AppPreferences.KEY_GOOGLE_PHOTO_URL)
            .remove(AppPreferences.KEY_GOOGLE_ID_TOKEN)
            .remove(AppPreferences.KEY_GOOGLE_REFRESH_TOKEN)
            .remove(AppPreferences.KEY_GOOGLE_EXPIRY_MS)
            .apply()
    }

    /**
     * Returns a Firebase ID token that is valid for at least ~60 more seconds,
     * refreshing it via the stored refresh token when needed. Null when signed out.
     */
    suspend fun ensureFreshIdToken(context: Context): String? {
        val prefs = AppPreferences.prefs(context)
        val stored = prefs.getString(AppPreferences.KEY_GOOGLE_ID_TOKEN, "").orEmpty()
        val expiryMs = prefs.getLong(AppPreferences.KEY_GOOGLE_EXPIRY_MS, 0L)
        if (stored.isNotBlank() && expiryMs > System.currentTimeMillis() + 60_000L) return stored

        val refreshToken = prefs.getString(AppPreferences.KEY_GOOGLE_REFRESH_TOKEN, "").orEmpty()
        if (refreshToken.isBlank() || !isConfigured()) return stored.ifBlank { null }

        return try {
            val json = withContext(Dispatchers.IO) {
                postForm(
                    urlStr = "https://securetoken.googleapis.com/v1/token?key=${BuildConfig.FIREBASE_API_KEY}",
                    body = "grant_type=refresh_token&refresh_token=" +
                        URLEncoder.encode(refreshToken, "UTF-8")
                )
            }
            saveTokens(context, json)
            AppPreferences.prefs(context)
                .getString(AppPreferences.KEY_GOOGLE_ID_TOKEN, "").orEmpty()
                .ifBlank { stored }
        } catch (ex: CancellationException) {
            throw ex
        } catch (_: Exception) {
            stored.ifBlank { null }
        }
    }

    private fun exchangeGoogleIdToken(context: Context, googleIdToken: String): GoogleUser {
        val postBody = "id_token=${URLEncoder.encode(googleIdToken, "UTF-8")}&providerId=google.com"
        val body = JSONObject().apply {
            put("postBody", postBody)
            put("requestUri", "http://localhost")
            put("returnIdToken", true)
            put("returnSecureToken", true)
        }.toString()
        val json = postJson(
            urlStr = "https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${BuildConfig.FIREBASE_API_KEY}",
            body = body
        )

        val uid = json.optString("localId").trim()
        if (uid.isBlank()) {
            throw IllegalStateException(errorMessage(json, "Google sign-in returned no user id."))
        }
        val user = GoogleUser(
            uid = uid,
            email = json.optString("email").trim(),
            displayName = json.optString("displayName").trim(),
            photoUrl = json.optString("photoUrl").trim()
        )
        saveTokens(context, json)
        AppPreferences.prefs(context).edit()
            .putString(AppPreferences.KEY_GOOGLE_UID, user.uid)
            .putString(AppPreferences.KEY_GOOGLE_EMAIL, user.email)
            .putString(AppPreferences.KEY_GOOGLE_DISPLAY_NAME, user.displayName)
            .putString(AppPreferences.KEY_GOOGLE_PHOTO_URL, user.photoUrl)
            .apply()
        return user
    }

    private fun saveTokens(context: Context, tokenJson: JSONObject) {
        val idToken = tokenJson.optString("idToken").trim()
        if (idToken.isBlank()) return
        val prefs = AppPreferences.prefs(context)
        val refreshToken = tokenJson.optString("refreshToken").trim()
            .ifBlank { prefs.getString(AppPreferences.KEY_GOOGLE_REFRESH_TOKEN, "").orEmpty() }
        val expiresInSec = tokenJson.optString("expiresIn").toLongOrNull() ?: 3600L
        val editor = prefs.edit()
            .putString(AppPreferences.KEY_GOOGLE_ID_TOKEN, idToken)
            .putLong(
                AppPreferences.KEY_GOOGLE_EXPIRY_MS,
                System.currentTimeMillis() + expiresInSec.coerceAtLeast(60L) * 1000L
            )
        if (refreshToken.isNotBlank()) {
            editor.putString(AppPreferences.KEY_GOOGLE_REFRESH_TOKEN, refreshToken)
        }
        editor.apply()
    }

    private fun errorMessage(json: JSONObject, fallback: String): String {
        val err = json.optJSONObject("error") ?: return fallback
        val message = err.optString("message").trim()
        return message.ifBlank { fallback }
    }

    private fun postJson(urlStr: String, body: String): JSONObject {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 10_000
            readTimeout = 15_000
            doOutput = true
            setRequestProperty("Content-Type", "application/json")
            setRequestProperty("User-Agent", "BSEB-Notes-Studio-Android-GoogleSignIn")
        }
        try {
            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(body) }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val text = stream?.let { s ->
                BufferedReader(InputStreamReader(s, Charsets.UTF_8)).use { r -> r.readText() }
            }.orEmpty()
            val json = runCatching { JSONObject(text) }.getOrDefault(JSONObject())
            if (code !in 200..299) {
                throw IllegalStateException(errorMessage(json, "Google sign-in HTTP $code"))
            }
            return json
        } finally {
            conn.disconnect()
        }
    }

    private fun postForm(urlStr: String, body: String): JSONObject {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 10_000
            readTimeout = 15_000
            doOutput = true
            setRequestProperty("Content-Type", "application/x-www-form-urlencoded")
            setRequestProperty("User-Agent", "BSEB-Notes-Studio-Android-GoogleSignIn")
        }
        try {
            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(body) }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val text = stream?.let { s ->
                BufferedReader(InputStreamReader(s, Charsets.UTF_8)).use { r -> r.readText() }
            }.orEmpty()
            val json = runCatching { JSONObject(text) }.getOrDefault(JSONObject())
            if (code !in 200..299) {
                throw IllegalStateException(errorMessage(json, "Token refresh HTTP $code"))
            }
            return json
        } finally {
            conn.disconnect()
        }
    }
}
