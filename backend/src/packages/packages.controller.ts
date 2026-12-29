import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';

export const packageDetailsQuery = `
  SELECT p.id::text,
         p.slug,
         p.published,
         json_build_object('ar', p.name_ar, 'en', p.name_en) AS name,
         json_build_object('ar', p.description_ar, 'en', p.description_en) AS description,
         json_build_object('ar', p.features_ar, 'en', p.features_en) AS features,
         json_build_object('ar', p.conditions_ar, 'en', p.conditions_en) AS conditions,
         json_build_object('ar', p.policy_ar, 'en', p.policy_en) AS policy,
         true AS "requiresClinicReviewBeforePayment",
         'package_request' AS "bookingMethod",
         p.quote_transport_mode AS "transportMode",
         ARRAY(
           SELECT f.region_code FROM package_transport_fees f
           WHERE f.package_id = p.id AND p.quote_transport_mode <> 'none'
           ORDER BY f.region_code
         ) AS "transportRegions",
         p.quote_stallion_fee_required AS "stallionFeeRequired",
         CASE WHEN p.price IS NOT NULL THEN
           json_build_object('amount', p.price::text, 'currency', p.currency)
         END AS price
  FROM packages p
`;

const publishedPackages = `${packageDetailsQuery} WHERE p.published = true`;

@Controller('api/packages')
export class PackagesController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listPublished() {
    return this.db.query(`${publishedPackages} ORDER BY p.id`);
  }

  @Get(':slug')
  async findPublished(@Param('slug') slug: string) {
    const [item] = await this.db.query(`${publishedPackages} AND p.slug = $1`, [slug]);
    if (!item) throw new NotFoundException('Package not found.');
    return item;
  }
}
