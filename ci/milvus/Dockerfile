# Milvus that any uid can run (Curiosity-Corp/phantoms#13, decision 014).
#
# The upstream image ships /milvus (binary, libraries, configs) as milvus:milvus
# with mode 774 and /var/lib/milvus as milvus:milvus 755, so only uid 999 or
# its group can run the binary or write data. A platform that starts every
# container as another uid (the shared CI runner pool forces uid 1000 and
# gid 1000 and refuses a per-service user) gets "Permission denied".
#
# This image changes permissions only; the binary, libraries and configuration
# are the upstream ones, and the default user stays milvus (uid 999):
# - group 0 gets the owner's rights, the usual arbitrary-uid pattern for
#   platforms that run an unknown uid with gid 0;
# - everyone may read and run /milvus, because the CI pool runs gid 1000, not 0;
# - /var/lib/milvus is writable by every user with the sticky bit, like /tmp.
#   Data written there is disposable test data. A real deployment mounts a
#   volume on it, and the volume's ownership (fsGroup) governs access then.
#
# Keep the tag and digest equal to the milvus image in compose.yaml. Built only
# by the milvus-ci-image job in .gitlab-ci.yml, never locally.
ARG MILVUS_IMAGE=docker.io/milvusdb/milvus:v3.0.3@sha256:08747249b27c64f158db79a53ba008f89314ee240c731e585a7ec4fb7140731e
FROM ${MILVUS_IMAGE}

USER root
RUN chgrp -R 0 /milvus /var/lib/milvus \
 && chmod -R g=u,o+rX /milvus \
 && chmod 1777 /var/lib/milvus
USER milvus
