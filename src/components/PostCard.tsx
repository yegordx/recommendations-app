import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Pressable } from 'react-native';
import { PostResponse } from '../constants/types';
import { Avatar } from './Avatar';
import { Colors } from '../constants/colors';
import { postInteraction } from '../api/interactions';
import { useLanguage } from '../store/LanguageContext';
import { Language } from '../constants/translations';

type Props = {
  post: PostResponse;
  onPress?: () => void;
};

function timeAgo(iso: string, language: Language): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  const [m, h, d] = language === 'en' ? ['min ago', 'h ago', 'd ago'] : ['хв тому', 'год тому', 'дн тому'];
  if (diff < 3600) return `${Math.floor(diff / 60)} ${m}`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} ${h}`;
  return `${Math.floor(diff / 86400)} ${d}`;
}

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export function PostCard({ post, onPress }: Props) {
  const { language } = useLanguage();
  const [liked, setLiked] = useState(false);
  const likeCount = (post.likeCount ?? 0) + (liked ? 1 : 0);

  async function handleLike() {
    const next = !liked;
    setLiked(next);
    // A like is a signal for the recommender; taking it back only changes the screen.
    // Dislike (type 4) is a separate, strong negative signal and is never sent from here.
    if (!next) return;
    try {
      await postInteraction(post.id, 3);
    } catch {}
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && onPress ? styles.cardPressed : null]}
    >
      <View style={styles.header}>
        <View style={styles.userRow}>
          <Avatar name={post.ownerName} size={36} borderRadius={10} />
          <Text style={styles.username}>@{post.ownerName}</Text>
        </View>
        <Text style={styles.time}>{timeAgo(post.createdAt, language)}</Text>
      </View>

      <Text style={styles.body}>{post.body}</Text>

      {post.userTags?.length > 0 && (
        <View style={styles.userTagsBlock}>
          <View style={styles.tagsRow}>
            {post.userTags.map((t) => (
              <Text key={t.id} style={styles.userTag}>#{t.name}</Text>
            ))}
          </View>
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity onPress={handleLike} style={styles.action}>
          <Text style={[styles.actionIcon, liked && styles.likedIcon]}>{liked ? '♥' : '♡'}</Text>
          <Text style={styles.actionCount}>{formatCount(likeCount)}</Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 10,
  },
  cardPressed: {
    opacity: 0.7,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  username: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  time: {
    color: Colors.secondaryText,
    fontSize: 12,
  },
  body: {
    color: Colors.white,
    fontSize: 15,
    lineHeight: 22,
  },
  userTagsBlock: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#444444',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  userTag: {
    color: Colors.white,
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    gap: 20,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionIcon: {
    fontSize: 18,
    color: Colors.secondaryText,
  },
  likedIcon: {
    color: '#e05252',
  },
  actionCount: {
    color: Colors.secondaryText,
    fontSize: 13,
  },
});
