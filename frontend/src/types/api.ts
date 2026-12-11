// Types matching the backend's OpenAPI spec (/docs/openapi.json).
// If the API returns something different, the API is right: update these.

export type Role = 'USER' | 'ADMIN'
export type Recommend = 'UP' | 'DOWN' | null

export interface ApiError {
  message: string
  errors?: { field: string; message: string }[]
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface User {
  id: string
  email: string
  name: string | null
  role: Role
  isEmailVerified: boolean
  /** false for accounts that only use Google sign-in */
  hasPassword: boolean
  /** true once the person has signed in with Google */
  googleLinked: boolean
  createdAt: string
}

export interface Trailer {
  site: string
  key: string
}

export interface MovieStats {
  watched: number
  thumbsUp: number
  thumbsDown: number
  inWatchlists: number
  comments: number
}

export interface MyStatus {
  watched: boolean
  recommend: Recommend
  inWatchlist: boolean
}

export interface Movie {
  id: string
  tmdbId: number
  title: string
  overview: string | null
  posterPath: string | null
  backdropPath: string | null
  releaseDate: string | null
  runtime: number | null
  genres: string[]
  tmdbRating: number | null
  tmdbVoteCount: number | null
  trailer: Trailer | null
  /** Only on GET /movies/:id */
  stats?: MovieStats
  /** On GET /movies/:id when logged in, and on /me/watchlist, /me/watched */
  me?: MyStatus
}

export interface TrendingMovie extends Movie {
  trending: {
    score: number
    watched: number
    thumbsUp: number
    thumbsDown: number
    watchlisted: number
    comments: number
  }
}

export interface RecommendedMovie extends Movie {
  recommendation: { thumbsUp: number; thumbsDown: number; percent: number }
}

export interface CastMember {
  name: string
  character: string | null
  profilePath: string | null
}

export interface Provider {
  name: string
  logoPath: string | null
}

export interface WhereToWatch {
  country: string
  available: boolean
  link: string | null
  stream: Provider[]
  free: Provider[]
  rent: Provider[]
  buy: Provider[]
  availableIn: string[]
  source: string
}

export interface Comment {
  id: string
  movieId: string
  parentId: string | null
  /** null when deleted */
  text: string | null
  isSpoiler: boolean
  deleted: boolean
  /** null when deleted */
  author: { id: string; name: string | null } | null
  likes: number
  likedByMe: boolean
  replyCount: number
  edited: boolean
  createdAt: string
  updatedAt: string
}

// ---------- Response shapes ----------
export interface MoviesPage { movies: Movie[]; pagination: Pagination }
export interface CommentsPage { comments: Comment[]; pagination: Pagination }
export interface UsersPage { users: User[]; pagination: Pagination }
export interface AuthResponse { message?: string; user: User; token: string }
export interface MessageResponse { message: string }
export interface MyStatusResponse { me: MyStatus; stats: MovieStats }
export interface LikeResponse { likes: number; likedByMe: boolean }
export interface TrendingWorldwide extends MoviesPage { window: 'day' | 'week' }
export interface TrendingHere {
  days: number
  scoring: Record<'thumbsUp' | 'watched' | 'comments' | 'thumbsDown' | 'watchlisted', number>
  movies: TrendingMovie[]
}
export interface MostRecommended { minVotes: number; movies: RecommendedMovie[] }

// ---------- Query options ----------
export type MovieSort = 'popular' | 'rating' | 'newest'
export type CommentSort = 'newest' | 'top'
export interface MovieQuery {
  search?: string
  genre?: string
  year?: number
  sort?: MovieSort
  page?: number
}
