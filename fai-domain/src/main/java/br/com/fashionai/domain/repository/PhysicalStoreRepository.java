package br.com.fashionai.domain.repository;

import br.com.fashionai.domain.model.PhysicalStore;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import java.util.Optional;

import br.com.fashionai.domain.model.WardrobeItem;

public interface PhysicalStoreRepository extends JpaRepository<PhysicalStore, UUID> {
    @Query("""
            select s from PhysicalStore s join fetch s.brand b left join fetch s.map m left join fetch b.brandProfile bp
            where (:name = '' or locate(lower(:name), lower(s.name)) > 0)
              and (:brand = '' or locate(lower(:brand), lower(b.name)) > 0)
              and (:region = '' or locate(lower(:region), lower(concat(s.city, ' ', s.region, ' ', s.country))) > 0)
              and (:map = '' or m.slug = :map)
              and (:profile is null or (bp.id = :profile
                   and bp.approvalStatus = br.com.fashionai.domain.model.enums.ApprovalStatus.APROVADO))
            order by s.name, s.id
            """)
    Slice<PhysicalStore> search(@Param("name") String name, @Param("brand") String brand,
                                @Param("region") String region, @Param("map") String map,
                                @Param("profile") UUID profile, Pageable page);
    @Query("""
            select s from PhysicalStore s join fetch s.brand b left join fetch s.map left join fetch b.brandProfile
            where s.id = :store
            """)
    Optional<PhysicalStore> detail(@Param("store") UUID store);

    @Query("""
            select distinct w from WardrobeItem w
            where w.forSale = true and w.user.status = br.com.fashionai.domain.model.enums.AccountStatus.ACTIVE
              and w.availabilityStatus = br.com.fashionai.domain.model.enums.AvailabilityStatus.AVAILABLE
              and w.visibility = br.com.fashionai.domain.model.enums.Visibility.PUBLIC
              and w.moderationStatus = br.com.fashionai.domain.model.enums.ModerationStatus.APPROVED
              and (:status = '' or w.auraMetamorphoseStatus = :status)
              and (:name = '' or locate(lower(:name), lower(w.name)) > 0)
              and (w.expiresAt is null or w.expiresAt > :now)
              and (exists (
                  select 1 from PhysicalStore s join s.brand b join b.brandProfile bp left join s.map m
                  where (:store is null or s.id = :store)
                    and (:profile is null or bp.id = :profile)
                    and (:brand = '' or locate(lower(:brand), lower(b.name)) > 0)
                    and (:map = '' or m.slug = :map)
                    and (:region = '' or locate(lower(:region), lower(concat(s.city, ' ', s.region, ' ', s.country))) > 0)
                    and bp.approvalStatus = br.com.fashionai.domain.model.enums.ApprovalStatus.APROVADO
                    and bp.owner.verified = true and bp.owner.status = br.com.fashionai.domain.model.enums.AccountStatus.ACTIVE
                    and ((w.user.id = bp.owner.id and w.physicalStoreItemId = s.id)
                      or exists (select 1 from MarketplaceNegotiation n where n.storeId = s.id
                           and n.id = w.negotiationId and n.pieceId = w.id and n.status = 'ACCEPTED' and n.expiresAt = w.expiresAt and n.expiresAt > :now))
              ) or (:store is null and :profile is not null and :region = '' and :brand = '' and :map = '' and exists (
                  select 1 from CatalogProduct p join Brand b on b.id = p.brandId
                  where p.managedPiece.id = w.id and b.brandProfile.id = :profile
                    and w.user.id = b.brandProfile.owner.id
              )))
            order by w.name, w.id
            """)
    Slice<WardrobeItem> pieces(@Param("store") UUID store, @Param("profile") UUID profile,
                                @Param("region") String region, @Param("status") String status,
                                @Param("name") String name, @Param("brand") String brand, @Param("map") String map,
                                @Param("now") java.time.Instant now, Pageable page);

    @Query("""
            select w from WardrobeItem w where w.user.id = :owner and w.forSale = false and w.expiresAt <= :now
              and w.availabilityStatus <> br.com.fashionai.domain.model.enums.AvailabilityStatus.ARCHIVED
              and (:archived = true and w.listingArchivedAt is not null or :archived = false and w.listingArchivedAt is null)
              and (:status = '' or w.auraMetamorphoseStatus = :status)
              and (:name = '' or locate(lower(:name), lower(w.name)) > 0)
              and ((:store is null and :region = '') or exists (
                  select 1 from PhysicalStore s where s.id=w.physicalStoreItemId
                    and (:store is null or :store=s.id)
                    and (:region = '' or locate(lower(:region), lower(concat(s.city, ' ', s.region, ' ', s.country))) > 0)
              ))
            order by w.expiresAt desc, w.id
            """)
    Slice<WardrobeItem> expired(@Param("owner") UUID owner, @Param("archived") boolean archived,
                               @Param("store") UUID store, @Param("region") String region, @Param("status") String status,
                               @Param("name") String name, @Param("now") java.time.Instant now, Pageable page);

    List<PhysicalStore> findByMap_SlugAndIdIn(String map, Collection<UUID> stores);
}
