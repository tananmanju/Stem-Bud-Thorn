import React, { useState, useEffect } from "react";
import SingleApplication from "./SingleApplication";
import { fetchApplications, Application, PaginationMeta } from "./services/api";
import { Button } from "./ui/Button/Button";
import styles from "./Applications.module.css";

const Applications = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadApplications = async (page: number) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, pagination: paginationMeta } = await fetchApplications(page, 5);
      
      if (page === 1) {
        setApplications(data);
      } else {
        setApplications(prev => [...prev, ...data]);
      }
      
      setPagination(paginationMeta);
      setCurrentPage(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    if (pagination?.next && !loading) {
      const nextPage = currentPage + 1;
      loadApplications(nextPage);
    }
  };

  useEffect(() => {
    loadApplications(1);
  }, []);

  if (error) {
    return (
      <div className={styles.Applications}>
        <div className={styles.error}>
          <p>Error: {error}</p>
          <Button className="" onClick={() => loadApplications(1)}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.Applications}>
      {applications.map((application) => (
        <SingleApplication key={application.id} application={application} />
      ))}
      
      {loading && (
        <div className={styles.loading}>
          <p>Loading applications...</p>
        </div>
      )}
      
      {pagination?.next && !loading && (
        <div className={styles.loadMore}>
          <Button className="" onClick={handleLoadMore} disabled={loading}>
            Load More
          </Button>
        </div>
      )}
    </div>
  );
};

export default Applications;
