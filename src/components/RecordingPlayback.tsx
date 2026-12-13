import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Pressable, Text, View } from 'react-native';

interface RecordingPlaybackProps {
  audioUri: string | null;
}

/** Mic check for mock mode: plays back what the recorder captured. */
export function RecordingPlayback({ audioUri }: RecordingPlaybackProps) {
  if (!audioUri) {
    return (
      <Text className="mt-2 text-xs font-sans-semibold text-accent-700">
        Mic check: no audio was captured. Check the app has microphone permission, then try again.
      </Text>
    );
  }
  return <PlaybackButton audioUri={audioUri} />;
}

function PlaybackButton({ audioUri }: { audioUri: string }) {
  const player = useAudioPlayer(audioUri);
  const status = useAudioPlayerStatus(player);
  const seconds = status.duration > 0 ? `${status.duration.toFixed(1)}s` : '';

  const toggle = async () => {
    if (status.playing) {
      player.pause();
      return;
    }
    // Recording mode routes iOS audio to the quiet earpiece, so switch back to the speaker first.
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    if (status.didJustFinish || (status.duration > 0 && status.currentTime >= status.duration)) {
      await player.seekTo(0);
    }
    player.play();
  };

  return (
    <View className="mt-2 flex-row items-center">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={status.playing ? 'Pause your recording' : 'Play your recording'}
        onPress={() => void toggle()}
        className="rounded-full bg-accent-700 px-3 py-1.5 active:opacity-70"
      >
        <Text className="text-xs font-sans-semibold text-white">
          {status.playing ? 'Pause' : 'Play your recording'}
        </Text>
      </Pressable>
      <Text className="ml-2 text-xs font-sans text-accent-700">Mic check {seconds}</Text>
    </View>
  );
}
