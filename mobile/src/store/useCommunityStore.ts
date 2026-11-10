import { create } from 'zustand';
import { CommunityComment, CommunityLeaderboardEntry, CommunityPost } from '../types';
import { communityApi } from '../services/apiServices';
import { playNotificationSound } from '../utils/notificationSound';

export interface PostItem extends CommunityPost {
  gameTag?: string;
  isBookmarked?: boolean;
}

export type CommunitySegment = 'FEED' | 'COMMS' | 'PROFILE';

interface CommunityState {
  activeSegment: CommunitySegment;
  setActiveSegment: (segment: CommunitySegment) => void;
  posts: PostItem[];
  boards: { id: number; name: string; slug: string; description: string }[];
  leaderboard: CommunityLeaderboardEntry[];
  activePostDetail: {
    post: PostItem;
    comments: CommunityComment[];
  } | null;
  isLoadingPosts: boolean;
  isLoadingPostDetail: boolean;
  error: string | null;
  fetchPosts: (
    boardSlug?: string,
    sort?: string,
    category?: string,
    search?: string
  ) => Promise<void>;
  fetchBoards: () => Promise<void>;
  fetchLeaderboard: () => Promise<void>;
  openPostDetail: (post: PostItem) => Promise<void>;
  closePostDetail: () => void;
  addCommentToActivePost: (body: string, parentId?: number) => Promise<void>;
  voteCommentOnActivePost: (commentId: number, delta: 1 | -1) => Promise<void>;
  addPost: (post: {
    title: string;
    body: string;
    boardSlug?: string;
    boardName?: string;
    category?: string;
  }) => Promise<PostItem>;
  votePost: (id: number, delta: 1 | -1) => Promise<void>;
  toggleBookmark: (id: number) => void;
  markHelpful: (id: number) => Promise<void>;
}

export const useCommunityStore = create<CommunityState>((set, get) => ({
  activeSegment: 'FEED',
  setActiveSegment: (segment) => set({ activeSegment: segment }),
  posts: [],
  boards: [],
  leaderboard: [],
  activePostDetail: null,
  isLoadingPosts: true,
  isLoadingPostDetail: false,
  error: null,

  fetchBoards: async () => {
    try {
      const list = await communityApi.listBoards();
      if (Array.isArray(list)) {
        set({ boards: list });
      }
    } catch {}
  },

  fetchLeaderboard: async () => {
    try {
      const list = await communityApi.getLeaderboard();
      if (Array.isArray(list)) {
        set({ leaderboard: list });
      }
    } catch {}
  },

  fetchPosts: async (boardSlug, sort = 'hot', category = 'all', search = '') => {
    set({ isLoadingPosts: true, error: null });
    try {
      const apiPosts = await communityApi.listPosts({
        boardSlug,
        sort,
        category,
        search: search.trim() || undefined,
      });
      const mapped: PostItem[] = apiPosts.map((p) => ({
        ...p,
        gameTag: p.gameTitle || p.boardName || 'Discussion',
      }));
      set({ posts: mapped, isLoadingPosts: false, error: null });
    } catch (e: any) {
      set({
        isLoadingPosts: false,
        error: e?.message || 'Unable to load community posts right now.',
      });
    }
  },

  openPostDetail: async (post) => {
    set({
      isLoadingPostDetail: true,
      activePostDetail: {
        post,
        comments: post.comments || [],
      },
    });
    try {
      const res = await communityApi.getPost(post.slug || String(post.id));
      set({
        isLoadingPostDetail: false,
        activePostDetail: {
          post: {
            ...post,
            ...res.post,
            gameTag: res.post.gameTitle || res.post.boardName || post.gameTag || 'Discussion',
          },
          comments: res.comments || [],
        },
      });
    } catch {
      set({ isLoadingPostDetail: false });
    }
  },

  closePostDetail: () => {
    set({ activePostDetail: null, isLoadingPostDetail: false });
  },

  addCommentToActivePost: async (body, parentId) => {
    const active = get().activePostDetail;
    if (!active) return;
    const newComment = await communityApi.createComment(active.post.id, { body, parentId });
    playNotificationSound('post');
    set((state) => {
      const updatedPosts = state.posts.map((p) =>
        p.id === active.post.id ? { ...p, commentsCount: (p.commentsCount || 0) + 1 } : p
      );
      return {
        posts: updatedPosts,
        activePostDetail: state.activePostDetail
          ? {
              post: {
                ...state.activePostDetail.post,
                commentsCount: (state.activePostDetail.post.commentsCount || 0) + 1,
              },
              comments: [...state.activePostDetail.comments, newComment],
            }
          : null,
      };
    });
  },

  voteCommentOnActivePost: async (commentId, requestedValue) => {
    playNotificationSound(requestedValue === 1 ? 'vote' : 'flag');
    set((state) => {
      if (!state.activePostDetail) return state;
      const updatedComments = state.activePostDetail.comments.map((c) => {
        if (c.id !== commentId) return c;
        const currentVote = c.userVote || 0;
        const isRetract = currentVote === requestedValue;
        const isSwitch = currentVote !== 0 && currentVote !== requestedValue;
        const nextVote: 1 | -1 | 0 = isRetract ? 0 : requestedValue;
        const diff = isRetract ? -requestedValue : isSwitch ? requestedValue * 2 : requestedValue;
        return {
          ...c,
          score: c.score + diff,
          userVote: nextVote,
        };
      });
      return {
        ...state,
        activePostDetail: {
          ...state.activePostDetail,
          comments: updatedComments,
        },
      };
    });
    try {
      const res = await communityApi.voteComment(commentId, requestedValue);
      set((state) => {
        if (!state.activePostDetail) return state;
        return {
          ...state,
          activePostDetail: {
            ...state.activePostDetail,
            comments: state.activePostDetail.comments.map((c) =>
              c.id === commentId
                ? { ...c, score: res.score, userVote: res.userVote ?? c.userVote }
                : c
            ),
          },
        };
      });
    } catch {}
  },

  addPost: async (newPostData) => {
    const created = await communityApi.createPost({
      title: newPostData.title,
      body: newPostData.body,
      boardSlug: newPostData.boardSlug || 'pc-gaming',
      category: newPostData.category || 'performance',
    });
    playNotificationSound('reward');
    const postItem: PostItem = {
      ...created,
      gameTag: created.gameTitle || created.boardName || 'Discussion',
    };
    set((state) => ({
      posts: [postItem, ...state.posts],
    }));
    return postItem;
  },

  votePost: async (id, requestedValue) => {
    playNotificationSound(requestedValue === 1 ? 'vote' : 'flag');

    set((state) => {
      const applyVote = (p: PostItem): PostItem => {
        const currentVote = p.userVote || 0;
        const isRetract = currentVote === requestedValue;
        const isSwitch = currentVote !== 0 && currentVote !== requestedValue;
        const nextVote: 1 | -1 | 0 = isRetract ? 0 : requestedValue;
        const diff = isRetract ? -requestedValue : isSwitch ? requestedValue * 2 : requestedValue;
        return {
          ...p,
          votesCount: p.votesCount + diff,
          userVote: nextVote,
        };
      };

      return {
        posts: state.posts.map((p) => (p.id === id ? applyVote(p) : p)),
        activePostDetail:
          state.activePostDetail && state.activePostDetail.post.id === id
            ? {
                ...state.activePostDetail,
                post: applyVote(state.activePostDetail.post),
              }
            : state.activePostDetail,
      };
    });

    try {
      const res = await communityApi.vote(id, requestedValue);
      if (res.votesCount !== undefined) {
        set((state) => ({
          posts: state.posts.map((p) =>
            p.id === id
              ? {
                  ...p,
                  votesCount: res.votesCount,
                  userVote: res.userVote !== undefined ? res.userVote : p.userVote,
                }
              : p
          ),
          activePostDetail:
            state.activePostDetail && state.activePostDetail.post.id === id
              ? {
                  ...state.activePostDetail,
                  post: {
                    ...state.activePostDetail.post,
                    votesCount: res.votesCount,
                    userVote:
                      res.userVote !== undefined
                        ? res.userVote
                        : state.activePostDetail.post.userVote,
                  },
                }
              : state.activePostDetail,
        }));
      }
    } catch {}
  },

  toggleBookmark: (id) => {
    set((state) => ({
      posts: state.posts.map((p) =>
        p.id === id ? { ...p, isBookmarked: !p.isBookmarked } : p
      ),
    }));
  },

  markHelpful: async (id) => {
    playNotificationSound('vote');
    set((state) => ({
      posts: state.posts.map((p) =>
        p.id === id
          ? {
              ...p,
              isHelpfulMarked: !p.isHelpfulMarked,
              helpfulReactionsCount: Math.max(
                0,
                (p.helpfulReactionsCount || 0) + (p.isHelpfulMarked ? -1 : 1)
              ),
            }
          : p
      ),
      activePostDetail:
        state.activePostDetail && state.activePostDetail.post.id === id
          ? {
              ...state.activePostDetail,
              post: {
                ...state.activePostDetail.post,
                isHelpfulMarked: !state.activePostDetail.post.isHelpfulMarked,
                helpfulReactionsCount: Math.max(
                  0,
                  (state.activePostDetail.post.helpfulReactionsCount || 0) +
                    (state.activePostDetail.post.isHelpfulMarked ? -1 : 1)
                ),
              },
            }
          : state.activePostDetail,
    }));
    try {
      const res = await communityApi.markHelpful(id);
      if (res.score !== undefined) {
        set((state) => ({
          posts: state.posts.map((p) =>
            p.id === id
              ? {
                  ...p,
                  isHelpfulMarked: Boolean(res.hasReacted),
                  helpfulReactionsCount: Number(
                    res.helpfulReactionsCount ?? p.helpfulReactionsCount ?? 0
                  ),
                  votesCount: Number(res.score),
                }
              : p
          ),
          activePostDetail:
            state.activePostDetail && state.activePostDetail.post.id === id
              ? {
                  ...state.activePostDetail,
                  post: {
                    ...state.activePostDetail.post,
                    isHelpfulMarked: Boolean(res.hasReacted),
                    helpfulReactionsCount: Number(
                      res.helpfulReactionsCount ??
                        state.activePostDetail.post.helpfulReactionsCount ??
                        0
                    ),
                    votesCount: Number(res.score),
                  },
                }
              : state.activePostDetail,
        }));
      }
    } catch {}
  },
}));
