package com.voicemacro.app.voice

import android.content.Context
import android.media.MediaRecorder
import android.os.Build
import java.io.File

/** Records the hold-to-speak clip as AAC in an .m4a file in the app cache. */
class AudioRecorder(private val context: Context) {
    private var recorder: MediaRecorder? = null
    private var outputFile: File? = null

    /** Starts recording. Throws if the microphone is unavailable. */
    fun start() {
        cancel()
        val file = File(context.cacheDir, "meal-${System.currentTimeMillis()}.m4a")
        val mediaRecorder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            MediaRecorder(context)
        } else {
            @Suppress("DEPRECATION")
            MediaRecorder()
        }
        try {
            mediaRecorder.setAudioSource(MediaRecorder.AudioSource.MIC)
            mediaRecorder.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            mediaRecorder.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            mediaRecorder.setAudioChannels(1)
            mediaRecorder.setAudioSamplingRate(44_100)
            mediaRecorder.setAudioEncodingBitRate(96_000)
            mediaRecorder.setOutputFile(file.absolutePath)
            mediaRecorder.prepare()
            mediaRecorder.start()
        } catch (e: Exception) {
            mediaRecorder.release()
            file.delete()
            throw e
        }
        recorder = mediaRecorder
        outputFile = file
    }

    /** Stops recording and returns the clip, or null when nothing usable was captured. */
    fun stop(): File? {
        val mediaRecorder = recorder ?: return null
        val file = outputFile
        recorder = null
        outputFile = null
        return try {
            mediaRecorder.stop()
            file
        } catch (e: RuntimeException) {
            // MediaRecorder throws when stopped before any audio was written (a very short tap).
            file?.delete()
            null
        } finally {
            mediaRecorder.release()
        }
    }

    fun cancel() {
        stop()?.delete()
    }
}
