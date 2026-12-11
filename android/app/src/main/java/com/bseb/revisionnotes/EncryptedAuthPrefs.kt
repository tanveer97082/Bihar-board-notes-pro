package com.bseb.revisionnotes

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

/**
 * Keystore-backed store for Google / email-password auth tokens and profile fields.
 *
 * Migration strategy (transparent — existing users are NOT signed out):
 *   * Reads check EncryptedSharedPreferences first; on a miss they fall back to the
 *     legacy plaintext prefs, copy the value into the encrypted store, and delete the
 *     plaintext key. First launch after the update migrates automatically.
 *   * Writes go to EncryptedSharedPreferences only and also remove the key from
 *     plaintext so no plaintext copy lingers.
 *   * clearAuthKeys() wipes the auth keys from both stores (used by signOut).
 *
 * Requires API 23+; minSdk is 24 so this is safe on all supported devices.
 * The application context is used (never an Activity) so the cached
 * EncryptedSharedPreferences cannot leak an Activity. The first call does a
 * one-time Android Keystore operation (fast on supported devices).
 *
 * Managed keys (single source of truth: AppPreferences.KEY_GOOGLE_*):
 *   KEY_GOOGLE_UID, KEY_GOOGLE_EMAIL, KEY_GOOGLE_DISPLAY_NAME, KEY_GOOGLE_PHOTO_URL,
 *   KEY_GOOGLE_ID_TOKEN, KEY_GOOGLE_REFRESH_TOKEN, KEY_GOOGLE_EXPIRY_MS
 */
object EncryptedAuthPrefs {

    private const val ENCRYPTED_PREFS_NAME = "bseb_notes_auth_encrypted"

    @Volatile
    private var encryptedPrefs: SharedPreferences? = null

    private fun masterKey(context: Context): MasterKey =
        MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()

    private fun getEncryptedPrefs(context: Context): SharedPreferences {
        val appContext = context.applicationContext
        return encryptedPrefs ?: synchronized(this) {
            encryptedPrefs ?: EncryptedSharedPreferences.create(
                appContext,
                ENCRYPTED_PREFS_NAME,
                masterKey(appContext),
                EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
            ).also { encryptedPrefs = it }
        }
    }

    private fun plainPrefs(context: Context): SharedPreferences =
        context.getSharedPreferences(AppPreferences.PREFS_NAME, Context.MODE_PRIVATE)

    /** Copy a single key from plaintext into the encrypted store, then delete the plaintext copy. */
    private fun migrateIfNeeded(context: Context, key: String) {
        val enc = getEncryptedPrefs(context)
        if (enc.contains(key)) return
        val plain = plainPrefs(context)
        if (!plain.contains(key)) return
        val editor = enc.edit()
        when {
            key == AppPreferences.KEY_GOOGLE_EXPIRY_MS -> {
                editor.putLong(key, plain.getLong(key, 0L))
            }
            else -> {
                val value = plain.getString(key, null) ?: return
                editor.putString(key, value)
            }
        }
        editor.apply()
        plain.edit().remove(key).apply()
    }

    fun getString(context: Context, key: String, default: String = ""): String {
        val enc = getEncryptedPrefs(context)
        return if (enc.contains(key)) {
            enc.getString(key, default) ?: default
        } else {
            migrateIfNeeded(context, key)
            getEncryptedPrefs(context).getString(key, default) ?: default
        }
    }

    fun getLong(context: Context, key: String, default: Long = 0L): Long {
        val enc = getEncryptedPrefs(context)
        return if (enc.contains(key)) {
            enc.getLong(key, default)
        } else {
            migrateIfNeeded(context, key)
            getEncryptedPrefs(context).getLong(key, default)
        }
    }

    fun edit(context: Context): Editor = Editor(context)

    class Editor private constructor(private val context: Context) {
        private val enc = getEncryptedPrefs(context)
        private val plain = plainPrefs(context)
        private val editor = enc.edit()
        private val plainRemovals = mutableListOf<String>()
        private var hasChanges = false

        fun putString(key: String, value: String): Editor {
            editor.putString(key, value)
            plainRemovals.add(key)
            hasChanges = true
            return this
        }

        fun putLong(key: String, value: Long): Editor {
            editor.putLong(key, value)
            plainRemovals.add(key)
            hasChanges = true
            return this
        }

        fun remove(key: String): Editor {
            editor.remove(key)
            plainRemovals.add(key)
            hasChanges = true
            return this
        }

        fun apply() {
            if (hasChanges) {
                editor.apply()
                if (plainRemovals.isNotEmpty()) {
                    val pEditor = plain.edit()
                    plainRemovals.forEach { pEditor.remove(it) }
                    pEditor.apply()
                }
            }
        }
    }

    /** Wipe the auth keys from both encrypted and plaintext stores (sign-out). */
    fun clearAuthKeys(context: Context) {
        val keys = listOf(
            AppPreferences.KEY_GOOGLE_UID,
            AppPreferences.KEY_GOOGLE_EMAIL,
            AppPreferences.KEY_GOOGLE_DISPLAY_NAME,
            AppPreferences.KEY_GOOGLE_PHOTO_URL,
            AppPreferences.KEY_GOOGLE_ID_TOKEN,
            AppPreferences.KEY_GOOGLE_REFRESH_TOKEN,
            AppPreferences.KEY_GOOGLE_EXPIRY_MS
        )
        val encEditor = getEncryptedPrefs(context).edit()
        keys.forEach { encEditor.remove(it) }
        encEditor.apply()
        val plainEditor = plainPrefs(context).edit()
        keys.forEach { plainEditor.remove(it) }
        plainEditor.apply()
    }
}
