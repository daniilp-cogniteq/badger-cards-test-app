/**
 * Formats a date string to a readable date format
 * @param dateString - ISO date string
 * @returns Formatted date string (e.g., "Nov 17, 2025")
 */
export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (error) {
    return dateString;
  }
};

/**
 * Formats a date string to a readable date and time format
 * @param dateString - ISO date string
 * @returns Formatted date and time string (e.g., "Nov 17, 2025 at 3:45 PM")
 */
export const formatDateTime = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch (error) {
    return dateString;
  }
};

/**
 * Calculates the duration between two dates
 * @param start - Start date string
 * @param end - End date string or null
 * @returns Formatted duration string (e.g., "5 minutes", "1 hour 23 minutes")
 */
export const getDuration = (start: string, end: string | null): string => {
  if (!end) {
    return 'In progress';
  }

  try {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffMs = endDate.getTime() - startDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''}`;
    }
    if (diffHours > 0) {
      const remainingMins = diffMins % 60;
      if (remainingMins > 0) {
        return `${diffHours} hour${diffHours > 1 ? 's' : ''} ${remainingMins} minute${remainingMins > 1 ? 's' : ''}`;
      }
      return `${diffHours} hour${diffHours > 1 ? 's' : ''}`;
    }
    return `${diffMins} minute${diffMins > 1 ? 's' : ''}`;
  } catch (error) {
    return 'Unknown';
  }
};

/**
 * Formats a date string to a relative time (e.g., "2 hours ago", "yesterday")
 * @param dateString - ISO date string
 * @returns Relative time string
 */
export const getRelativeTime = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) {
      return 'Just now';
    }
    if (diffMins < 60) {
      return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    }
    if (diffHours < 24) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    }
    if (diffDays === 1) {
      return 'Yesterday';
    }
    if (diffDays < 7) {
      return `${diffDays} days ago`;
    }
    return formatDate(dateString);
  } catch (error) {
    return dateString;
  }
};

